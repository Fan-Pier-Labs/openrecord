// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

// Points the origin record CloudFront reads (fake-mychart-origin.fanpierlabs.com) at the public IP of
// the fake-mychart task. There's no load balancer, so this record is the only thing that follows the
// task when Fargate Spot replaces it or a deploy starts a new one. Runs on every ECS task state change
// in the cluster (EventBridge) and re-derives the answer from the service's current tasks rather than
// trusting the event, so out-of-order or duplicate events converge on the same record.

const CLUSTER = process.env.CLUSTER ?? "fake-mychart-cluster";
const SERVICE = process.env.SERVICE ?? "fake-mychart-service";
const HOSTED_ZONE_ID = process.env.HOSTED_ZONE_ID ?? "";
const RECORD_NAME = process.env.RECORD_NAME ?? "fake-mychart-origin.fanpierlabs.com";
const TTL = 30;

export interface EcsTask {
  taskArn?: string;
  lastStatus?: string;
  desiredStatus?: string;
  startedAt?: Date | string;
  attachments?: { type?: string; details?: { name?: string; value?: string }[] }[];
}

/**
 * The task the origin should point at: the most recently started one that is RUNNING and meant to stay
 * that way. During a rolling deploy both tasks are RUNNING for a while; the new one wins, so traffic
 * moves as soon as it is up and the old one can drain.
 */
export function pickTask(tasks: EcsTask[]): { taskArn: string; eniId: string } | null {
  const live = tasks
    .filter((t) => t.lastStatus === "RUNNING" && t.desiredStatus === "RUNNING" && t.startedAt)
    .sort((a, b) => new Date(b.startedAt!).getTime() - new Date(a.startedAt!).getTime());
  for (const t of live) {
    const eni = t.attachments
      ?.find((a) => a.type === "ElasticNetworkInterface")
      ?.details?.find((d) => d.name === "networkInterfaceId")?.value;
    if (t.taskArn && eni) return { taskArn: t.taskArn, eniId: eni };
  }
  return null;
}

type Ctor = new (input?: unknown) => { send(command: unknown): Promise<unknown> };
async function sdk<K extends string>(name: string, ..._names: K[]): Promise<Record<K, Ctor>> {
  // eslint-disable-next-line no-restricted-syntax -- the SDK ships with the Lambda runtime and is not installed here
  return (await import(name)) as Record<K, Ctor>;
}

export async function handler(): Promise<{ ip: string | null; changed: boolean }> {
  if (!HOSTED_ZONE_ID) throw new Error("HOSTED_ZONE_ID is not set");
  const ecs = await sdk("@aws-sdk/client-ecs", "ECSClient", "ListTasksCommand", "DescribeTasksCommand");
  const ec2 = await sdk("@aws-sdk/client-ec2", "EC2Client", "DescribeNetworkInterfacesCommand");
  const r53 = await sdk("@aws-sdk/client-route-53", "Route53Client", "ListResourceRecordSetsCommand", "ChangeResourceRecordSetsCommand");
  const ecsClient = new ecs.ECSClient();

  const { taskArns = [] } = (await ecsClient.send(
    new ecs.ListTasksCommand({ cluster: CLUSTER, serviceName: SERVICE, desiredStatus: "RUNNING" }),
  )) as { taskArns?: string[] };
  const tasks = taskArns.length
    ? ((await ecsClient.send(new ecs.DescribeTasksCommand({ cluster: CLUSTER, tasks: taskArns }))) as { tasks?: EcsTask[] }).tasks ?? []
    : [];

  const picked = pickTask(tasks);
  if (!picked) {
    // Leave the old record alone: a stale IP fails the same way an empty answer would, and the next
    // RUNNING event fixes it.
    console.log(JSON.stringify({ msg: "no running task", taskArns }));
    return { ip: null, changed: false };
  }

  const { NetworkInterfaces = [] } = (await new ec2.EC2Client().send(
    new ec2.DescribeNetworkInterfacesCommand({ NetworkInterfaceIds: [picked.eniId] }),
  )) as { NetworkInterfaces?: { Association?: { PublicIp?: string } }[] };
  const ip = NetworkInterfaces[0]?.Association?.PublicIp;
  if (!ip) throw new Error(`task ${picked.taskArn} has no public IP on ${picked.eniId}`);

  const r53Client = new r53.Route53Client();
  const fqdn = RECORD_NAME.endsWith(".") ? RECORD_NAME : `${RECORD_NAME}.`;
  const { ResourceRecordSets = [] } = (await r53Client.send(
    new r53.ListResourceRecordSetsCommand({ HostedZoneId: HOSTED_ZONE_ID, StartRecordName: fqdn, StartRecordType: "A", MaxItems: 1 }),
  )) as { ResourceRecordSets?: { Name?: string; Type?: string; ResourceRecords?: { Value?: string }[] }[] };
  const current = ResourceRecordSets.find((r) => r.Name === fqdn && r.Type === "A")?.ResourceRecords?.[0]?.Value;
  if (current === ip) return { ip, changed: false };

  await r53Client.send(new r53.ChangeResourceRecordSetsCommand({
    HostedZoneId: HOSTED_ZONE_ID,
    ChangeBatch: { Changes: [{ Action: "UPSERT", ResourceRecordSet: { Name: fqdn, Type: "A", TTL, ResourceRecords: [{ Value: ip }] } }] },
  }));
  console.log(JSON.stringify({ msg: "origin updated", from: current ?? null, to: ip, task: picked.taskArn }));
  return { ip, changed: true };
}
