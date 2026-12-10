#!/usr/bin/env bash
# Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

#
# Sets up everything fake-mychart needs to be served without a load balancer:
#   CloudFront (fake-mychart.fanpierlabs.com) -> fake-mychart-origin.fanpierlabs.com:8080 -> the Fargate task
# The origin A record is kept on the task's public IP by this Lambda, which runs on every ECS task
# state change in the cluster. Idempotent: re-running updates the code and re-asserts the rest.
#
# Usage:  AWS_PROFILE=fanpierlabs ./deploy.sh
#
set -euo pipefail

PROFILE="${AWS_PROFILE:-fanpierlabs}"
REGION="${AWS_REGION:-us-east-2}"
FN_NAME="fake-mychart-origin-dns"
ROLE_NAME="fake-mychart-origin-dns-role"
RULE_NAME="fake-mychart-task-state"
CLUSTER="fake-mychart-cluster"
SERVICE="fake-mychart-service"
SG_NAME="fake-mychart-sg"
PORT=8080
ZONE_NAME="fanpierlabs.com"
RECORD_NAME="fake-mychart-origin.fanpierlabs.com"
PUBLIC_DOMAIN="fake-mychart.fanpierlabs.com"
RUNTIME="nodejs22.x"

cd "$(dirname "$0")"
AWS=(aws --profile "$PROFILE" --region "$REGION")
ACCOUNT_ID="$("${AWS[@]}" sts get-caller-identity --query Account --output text)"
FN_ARN="arn:aws:lambda:${REGION}:${ACCOUNT_ID}:function:${FN_NAME}"
CLUSTER_ARN="arn:aws:ecs:${REGION}:${ACCOUNT_ID}:cluster/${CLUSTER}"
ZONE_ID="$("${AWS[@]}" route53 list-hosted-zones-by-name --dns-name "$ZONE_NAME" --max-items 1 \
  --query 'HostedZones[0].Id' --output text | sed 's#/hostedzone/##')"

echo "==> Ensuring IAM role $ROLE_NAME exists"
if ! "${AWS[@]}" iam get-role --role-name "$ROLE_NAME" >/dev/null 2>&1; then
  "${AWS[@]}" iam create-role \
    --role-name "$ROLE_NAME" \
    --assume-role-policy-document '{
      "Version": "2012-10-17",
      "Statement": [{
        "Effect": "Allow",
        "Principal": { "Service": "lambda.amazonaws.com" },
        "Action": "sts:AssumeRole"
      }]
    }' >/dev/null
  "${AWS[@]}" iam attach-role-policy \
    --role-name "$ROLE_NAME" \
    --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
  echo "    created; waiting for IAM propagation..."
  sleep 10
fi
"${AWS[@]}" iam put-role-policy \
  --role-name "$ROLE_NAME" \
  --policy-name update-origin-record \
  --policy-document "{
    \"Version\": \"2012-10-17\",
    \"Statement\": [
      { \"Effect\": \"Allow\", \"Action\": \"ecs:ListTasks\", \"Resource\": \"*\",
        \"Condition\": { \"ArnEquals\": { \"ecs:cluster\": \"$CLUSTER_ARN\" } } },
      { \"Effect\": \"Allow\", \"Action\": \"ecs:DescribeTasks\",
        \"Resource\": \"arn:aws:ecs:${REGION}:${ACCOUNT_ID}:task/${CLUSTER}/*\" },
      { \"Effect\": \"Allow\", \"Action\": \"ec2:DescribeNetworkInterfaces\", \"Resource\": \"*\" },
      { \"Effect\": \"Allow\", \"Action\": [\"route53:ListResourceRecordSets\", \"route53:ChangeResourceRecordSets\"],
        \"Resource\": \"arn:aws:route53:::hostedzone/$ZONE_ID\" }
    ]
  }" >/dev/null
ROLE_ARN="$("${AWS[@]}" iam get-role --role-name "$ROLE_NAME" --query 'Role.Arn' --output text)"

echo "==> Ensuring log group /aws/lambda/$FN_NAME exists (30-day retention)"
"${AWS[@]}" logs create-log-group --log-group-name "/aws/lambda/$FN_NAME" 2>/dev/null || true
"${AWS[@]}" logs put-retention-policy --log-group-name "/aws/lambda/$FN_NAME" --retention-in-days 30

echo "==> Bundling handler"
TMP_DIR="$(mktemp -d)"
TMP_ZIP="$TMP_DIR/handler.zip"
trap 'rm -rf "$TMP_DIR"' EXIT
bun build src/handler.ts --target node --format esm --outfile "$TMP_DIR/handler.mjs" >/dev/null
zip -q -j "$TMP_ZIP" "$TMP_DIR/handler.mjs"

ENV_VARS="Variables={CLUSTER=$CLUSTER,SERVICE=$SERVICE,HOSTED_ZONE_ID=$ZONE_ID,RECORD_NAME=$RECORD_NAME}"
echo "==> Deploying function $FN_NAME"
if "${AWS[@]}" lambda get-function --function-name "$FN_NAME" >/dev/null 2>&1; then
  "${AWS[@]}" lambda update-function-code --function-name "$FN_NAME" --zip-file "fileb://$TMP_ZIP" >/dev/null
  "${AWS[@]}" lambda wait function-updated --function-name "$FN_NAME"
  "${AWS[@]}" lambda update-function-configuration --function-name "$FN_NAME" \
    --runtime "$RUNTIME" --handler handler.handler --timeout 30 --memory-size 128 \
    --environment "$ENV_VARS" >/dev/null
else
  "${AWS[@]}" lambda create-function --function-name "$FN_NAME" \
    --runtime "$RUNTIME" --handler handler.handler --role "$ROLE_ARN" --timeout 30 --memory-size 128 \
    --environment "$ENV_VARS" --zip-file "fileb://$TMP_ZIP" >/dev/null
fi
"${AWS[@]}" lambda wait function-updated --function-name "$FN_NAME"

echo "==> Triggering $FN_NAME on task state changes in $CLUSTER"
RULE_ARN="$("${AWS[@]}" events put-rule \
  --name "$RULE_NAME" \
  --event-pattern "{
    \"source\": [\"aws.ecs\"],
    \"detail-type\": [\"ECS Task State Change\"],
    \"detail\": { \"clusterArn\": [\"$CLUSTER_ARN\"], \"lastStatus\": [\"RUNNING\", \"STOPPED\"] }
  }" \
  --query RuleArn --output text)"
"${AWS[@]}" events put-targets --rule "$RULE_NAME" --targets "Id=lambda,Arn=$FN_ARN" >/dev/null
"${AWS[@]}" lambda add-permission \
  --function-name "$FN_NAME" \
  --statement-id events-task-state \
  --action lambda:InvokeFunction \
  --principal events.amazonaws.com \
  --source-arn "$RULE_ARN" >/dev/null 2>&1 || true

echo "==> Allowing CloudFront (only) to reach the task on port $PORT"
SG_ID="$("${AWS[@]}" ec2 describe-security-groups --filters "Name=group-name,Values=$SG_NAME" \
  --query 'SecurityGroups[0].GroupId' --output text)"
CF_PREFIX_LIST="$("${AWS[@]}" ec2 describe-managed-prefix-lists \
  --filters Name=prefix-list-name,Values=com.amazonaws.global.cloudfront.origin-facing \
  --query 'PrefixLists[0].PrefixListId' --output text)"
"${AWS[@]}" ec2 authorize-security-group-ingress --group-id "$SG_ID" --ip-permissions \
  "IpProtocol=tcp,FromPort=$PORT,ToPort=$PORT,PrefixListIds=[{PrefixListId=$CF_PREFIX_LIST,Description=CloudFront origin-facing}]" \
  >/dev/null 2>&1 || true

echo "==> Pointing $RECORD_NAME at the running task"
"${AWS[@]}" lambda invoke --function-name "$FN_NAME" --cli-binary-format raw-in-base64-out \
  --payload '{}' "$TMP_DIR/out.json" >/dev/null
cat "$TMP_DIR/out.json"; echo

echo "==> Ensuring the $PUBLIC_DOMAIN CloudFront origin is $RECORD_NAME:$PORT"
DIST_ID="$("${AWS[@]}" cloudfront list-distributions \
  --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, '$PUBLIC_DOMAIN')].Id | [0]" --output text)"
"${AWS[@]}" cloudfront get-distribution-config --id "$DIST_ID" --output json > "$TMP_DIR/dist.json"
ETAG="$(python3 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["ETag"])' "$TMP_DIR/dist.json")"
if python3 -I - "$TMP_DIR/dist.json" "$RECORD_NAME" "$PORT" "$TMP_DIR/new.json" <<'EOF'
import json, sys
path, record, port, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
cfg = json.load(open(path))["DistributionConfig"]
origins = cfg["Origins"]["Items"]
assert len(origins) == 1, f"expected one origin, found {len(origins)}"
o = origins[0]
if o["DomainName"] == record and o["CustomOriginConfig"]["HTTPPort"] == port:
    sys.exit(1)  # already done
o["DomainName"] = record
o["CustomOriginConfig"]["HTTPPort"] = port
o["CustomOriginConfig"]["OriginProtocolPolicy"] = "http-only"
json.dump(cfg, open(out, "w"))
EOF
then
  "${AWS[@]}" cloudfront update-distribution --id "$DIST_ID" --if-match "$ETAG" \
    --distribution-config "file://$TMP_DIR/new.json" >/dev/null
  echo "    updated $DIST_ID; it takes a few minutes to roll out"
else
  echo "    already set"
fi

echo "==> Detaching any load balancer from $SERVICE"
if [ "$("${AWS[@]}" ecs describe-services --cluster "$CLUSTER" --services "$SERVICE" \
      --query 'length(services[0].loadBalancers)' --output text)" != "0" ]; then
  "${AWS[@]}" ecs update-service --cluster "$CLUSTER" --service "$SERVICE" --load-balancers '[]' >/dev/null
  echo "    detached; ECS replaces the task, and the Lambda follows it"
else
  echo "    none attached"
fi

echo ""
echo "==> Done. Logs: aws --profile $PROFILE --region $REGION logs tail /aws/lambda/$FN_NAME --follow"
