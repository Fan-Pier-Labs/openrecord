// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { beforeEach, describe, expect, mock, test } from "bun:test";

let tasks: unknown[];
let publicIp: string | undefined;
let currentRecord: string | undefined;
const changes: unknown[] = [];

const command = (name: string) => class { readonly name = name; constructor(readonly input: Record<string, unknown>) {} };
type Cmd = { name: string; input: Record<string, unknown> };

void mock.module("@aws-sdk/client-ecs", () => ({
  ECSClient: class {
    send(c: Cmd) {
      if (c.name === "ListTasks") return Promise.resolve({ taskArns: (tasks as { taskArn: string }[]).map((t) => t.taskArn) });
      return Promise.resolve({ tasks });
    }
  },
  ListTasksCommand: command("ListTasks"),
  DescribeTasksCommand: command("DescribeTasks"),
}));
void mock.module("@aws-sdk/client-ec2", () => ({
  EC2Client: class { send() { return Promise.resolve({ NetworkInterfaces: [{ Association: publicIp ? { PublicIp: publicIp } : undefined }] }); } },
  DescribeNetworkInterfacesCommand: command("DescribeNetworkInterfaces"),
}));
void mock.module("@aws-sdk/client-route-53", () => ({
  Route53Client: class {
    send(c: Cmd) {
      if (c.name === "List") {
        return Promise.resolve({ ResourceRecordSets: currentRecord
          ? [{ Name: "fake-mychart-origin.fanpierlabs.com.", Type: "A", ResourceRecords: [{ Value: currentRecord }] }]
          : [] });
      }
      changes.push(c.input);
      return Promise.resolve({});
    }
  },
  ListResourceRecordSetsCommand: command("List"),
  ChangeResourceRecordSetsCommand: command("Change"),
}));

process.env.HOSTED_ZONE_ID = "ZTEST";
const { handler, pickTask } = await import("../handler");

const task = (id: string, startedAt: string, over: Record<string, unknown> = {}) => ({
  taskArn: `arn:task/${id}`,
  lastStatus: "RUNNING",
  desiredStatus: "RUNNING",
  startedAt,
  attachments: [{ type: "ElasticNetworkInterface", details: [{ name: "networkInterfaceId", value: `eni-${id}` }] }],
  ...over,
});

describe("pickTask", () => {
  test("prefers the newest running task, so a rolling deploy moves traffic to the new one", () => {
    expect(pickTask([task("old", "2026-12-01T00:00:00Z"), task("new", "2026-12-02T00:00:00Z")]))
      .toEqual({ taskArn: "arn:task/new", eniId: "eni-new" });
  });

  test("skips tasks that are stopping or not yet running", () => {
    expect(pickTask([
      task("draining", "2026-12-03T00:00:00Z", { desiredStatus: "STOPPED" }),
      task("pending", "2026-12-04T00:00:00Z", { lastStatus: "PENDING" }),
      task("live", "2026-12-01T00:00:00Z"),
    ])).toEqual({ taskArn: "arn:task/live", eniId: "eni-live" });
  });

  test("returns null when nothing is running", () => {
    expect(pickTask([])).toBeNull();
    expect(pickTask([task("x", "2026-12-01T00:00:00Z", { attachments: [] })])).toBeNull();
  });
});

describe("handler", () => {
  beforeEach(() => {
    tasks = [task("a", "2026-12-01T00:00:00Z")];
    publicIp = "203.0.113.7";
    currentRecord = undefined;
    changes.length = 0;
    console.log = () => {};
  });

  test("upserts the origin record when the IP moved", async () => {
    currentRecord = "203.0.113.1";
    expect(await handler()).toEqual({ ip: "203.0.113.7", changed: true });
    expect(changes).toEqual([{
      HostedZoneId: "ZTEST",
      ChangeBatch: { Changes: [{ Action: "UPSERT", ResourceRecordSet: {
        Name: "fake-mychart-origin.fanpierlabs.com.", Type: "A", TTL: 30, ResourceRecords: [{ Value: "203.0.113.7" }],
      } }] },
    }]);
  });

  test("leaves the record alone when it already matches", async () => {
    currentRecord = "203.0.113.7";
    expect(await handler()).toEqual({ ip: "203.0.113.7", changed: false });
    expect(changes).toEqual([]);
  });

  test("keeps the last record when no task is running", async () => {
    tasks = [];
    expect(await handler()).toEqual({ ip: null, changed: false });
    expect(changes).toEqual([]);
  });

  test("fails loudly when the task has no public IP", async () => {
    publicIp = undefined;
    await expect(handler()).rejects.toThrow(/no public IP/);
  });
});
