import { buildGraph } from "@/lib/jobs/graph/build-graph";
import { JobGraph } from "@/lib/jobs/graph/types";
import { describe, expect, test } from "vitest";
import { makeJob } from "./jobs-helpers";

describe("Job graph tests", () => {
  test("should return empty nodes, links, height=0, width=0 when no jobs", () => {
    const graph = buildGraph([]);

    expect(graph.nodes.length).toBe(0);
    expect(graph.links.length).toBe(0);
    expect(graph.height).toBe(0);
    expect(graph.width).toBe(0);
  });

  const findNode = (graph: JobGraph, id: string) => {
    return graph.nodes.find((n) => n.id === id);
  };

  const findLink = (graph: JobGraph, id: string) => {
    return graph.links.find((n) => n.id === id);
  };

  test("only saved jobs", () => {
    const jobs = Array.from({ length: 3 }, () => makeJob());
    const graph = buildGraph(jobs);

    expect(graph.nodes.length).toBe(1);
    expect(graph.links.length).toBe(0);

    expect(graph.nodes.every((n) => n.kind === "saved")).toBeTruthy();
    expect(graph.nodes.every((n) => n.interviewRound === null)).toBeTruthy();

    expect(graph.links.length).toBe(0);

    const savedNode = findNode(graph, "saved");

    expect(savedNode?.stageJobs.length).toBe(jobs.length);
    expect(savedNode?.totalJobs.length).toBe(jobs.length);
  });

  test("only applied jobs", () => {
    const jobs = Array.from({ length: 3 }, () =>
      makeJob({ status: "applied" })
    );
    const graph = buildGraph(jobs);

    // nodes
    expect(graph.nodes.length).toBe(2);

    const savedNode = findNode(graph, "saved");
    const appliedNode = findNode(graph, "applied");

    expect(appliedNode?.kind === "applied").toBeTruthy();
    expect(graph.nodes.every((n) => n.interviewRound === null)).toBeTruthy();

    expect(graph.nodes.map((n) => n.id)).toEqual(["saved", "applied"]);

    expect(savedNode?.stageJobs.length).toBe(0);
    expect(savedNode?.totalJobs.length).toBe(jobs.length);

    expect(appliedNode?.stageJobs.length).toBe(jobs.length);
    expect(appliedNode?.totalJobs.length).toBe(jobs.length);

    // links
    const savedAppliedLink = findLink(graph, "saved->applied");

    expect(graph.links.length).toBe(1);
    expect(savedAppliedLink?.sourceId).toBe("saved");
    expect(savedAppliedLink?.targetId).toBe("applied");
  });

  test("applied and interviewed (1-round) jobs", () => {
    const appliedJobsCount = 2;
    const interviewedJobsCount = 3;

    const jobs = [
      ...Array.from({ length: appliedJobsCount }, () =>
        makeJob({ status: "applied" })
      ),
      ...Array.from({ length: interviewedJobsCount }, () =>
        makeJob({ status: "interviewed", interviewCount: 1 })
      ),
    ];
    const graph = buildGraph(jobs);

    // nodes
    const savedNode = findNode(graph, "saved");
    const appliedNode = findNode(graph, "applied");
    const interviewedNode = findNode(graph, "interviewed_1");

    expect(graph.nodes.length).toBe(3); // saved, applied, interviewed_1

    expect(graph.nodes.map((n) => n.id)).toEqual([
      "saved",
      "applied",
      "interviewed_1",
    ]);
    expect(interviewedNode?.interviewRound === 1).toBeTruthy();

    // saved
    expect(savedNode?.stageJobs.length).toBe(0);
    expect(savedNode?.totalJobs.length).toBe(jobs.length);

    // applied
    expect(appliedNode?.stageJobs.length).toBe(appliedJobsCount);
    expect(appliedNode?.totalJobs.length).toBe(jobs.length);

    // interviewed_1
    expect(interviewedNode?.stageJobs.length).toBe(interviewedJobsCount);
    expect(interviewedNode?.totalJobs.length).toBe(interviewedJobsCount);

    // links
    const savedAppliedLink = findLink(graph, "saved->applied");
    const appliedInterviewedLink = findLink(graph, "applied->interviewed_1");

    expect(graph.links.length).toBe(2);
    expect(savedAppliedLink?.sourceId).toBe("saved");
    expect(savedAppliedLink?.targetId).toBe("applied");

    expect(appliedInterviewedLink?.sourceId).toBe("applied");
    expect(appliedInterviewedLink?.targetId).toBe("interviewed_1");
  });

  test("direct hire", () => {
    const jobs = [makeJob({ status: "hired", interviewCount: 0 })];
    const graph = buildGraph(jobs);

    expect(graph.nodes.length).toBe(3); // saved, applied, hired_0
    expect(graph.nodes.map((n) => n.id)).toEqual([
      "saved",
      "applied",
      "hired_0",
    ]);

    graph.nodes.forEach((n) => {
      expect(n.totalJobs.length).toBe(1);
    });

    const links = [
      findLink(graph, "saved->applied"),
      findLink(graph, "applied->hired_0"),
    ];

    expect(graph.links).toEqual(links);
  });

  test("accumulating rails", () => {
    const jobs = [
      makeJob({ status: "ghosted", interviewCount: 0 }),
      makeJob({ status: "ghosted", interviewCount: 0 }),
      makeJob({ status: "ghosted", interviewCount: 1 }),
      makeJob({ status: "ghosted", interviewCount: 2 }),

      makeJob({ status: "rejected", interviewCount: 1 }),
      makeJob({ status: "rejected", interviewCount: 1 }),
      makeJob({ status: "rejected", interviewCount: 2 }),
    ];
    const graph = buildGraph(jobs);

    expect(graph.nodes.length).toBe(9);
    expect(graph.nodes.map((n) => n.id)).toEqual([
      "saved",
      "applied",

      "ghosted_0",

      "interviewed_1",
      "ghosted_1",
      "rejected_1",

      "interviewed_2",
      "ghosted_2",
      "rejected_2",
    ]);
  });
});
