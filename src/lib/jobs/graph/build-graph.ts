import { Status as JobOfferStatus } from "@/server/db/schema/tables";
import { Jobs } from "@/trpc/routers/jobs";
import {
  buildBezierPath,
  getNodeCoords,
  GRAPH_HEIGHT,
  PADDING,
  scaleThickness,
} from "./geometry";
import {
  type GraphLink,
  type GraphNode,
  type JobGraph,
  OUTCOME_RAILS,
  type OutcomeRail,
} from "./types";

const createLinkAdder = (
  links: GraphLink[],
  nodesById: Map<string, GraphNode>,
  maxCount: number
) => {
  return (
    sourceId: string,
    targetId: string,
    kind: JobOfferStatus,
    count: number
  ) => {
    if (count <= 0) return;

    const source = nodesById.get(sourceId);
    const target = nodesById.get(targetId);
    if (!source || !target) return;

    links.push({
      id: `${sourceId}->${targetId}`,
      sourceId,
      targetId,
      kind,
      path: buildBezierPath(source.coords, target.coords),
      thickness: scaleThickness(count, maxCount),
      count,
    });
  };
};

export const buildGraph = (jobs: Jobs): JobGraph => {
  if (jobs.length === 0) {
    return { nodes: [], links: [], width: 0, height: 0 };
  }

  const nodes: GraphNode[] = [];
  const maxInterviews = Math.max(0, ...jobs.map((j) => j.interviewCount));

  const calculateWidth = () =>
    Math.max(...nodes.map((n) => n.coords.x)) + PADDING;

  const addNode = ({
    id,
    kind,
    interviewRound,
    stageJobs,
    totalJobs,
  }: Omit<GraphNode, "coords">) => {
    nodes.push({
      id,
      kind,
      interviewRound,
      coords: getNodeCoords(kind, interviewRound),
      stageJobs,
      totalJobs,
    });
  };

  const savedJobs = jobs.filter((j) => j.status === "saved");
  addNode({
    id: "saved",
    kind: "saved",
    interviewRound: null,
    stageJobs: savedJobs,
    totalJobs: jobs,
  });

  const appliedTotal = jobs.filter((j) => j.status !== "saved");
  const appliedStage = jobs.filter((j) => j.status === "applied");

  if (appliedTotal.length === 0) {
    return {
      nodes,
      links: [],
      width: calculateWidth(),
      height: GRAPH_HEIGHT,
    };
  }

  addNode({
    id: "applied",
    kind: "applied",
    interviewRound: null,
    stageJobs: appliedStage,
    totalJobs: appliedTotal,
  });

  const cumulativeByOutcome: Record<OutcomeRail, Jobs> = {
    ghosted: [],
    hired: [],
    rejected: [],
  };

  for (let round = 0; round <= maxInterviews; round++) {
    if (round >= 1) {
      const roundTotal = jobs.filter((j) => j.interviewCount >= round);
      const roundStage = jobs.filter(
        (j) => j.status === "interviewed" && j.interviewCount === round
      );

      if (roundTotal.length > 0) {
        addNode({
          id: `interviewed_${round}`,
          kind: "interviewed",
          interviewRound: round,
          stageJobs: roundStage,
          totalJobs: roundTotal,
        });
      }
    }

    for (const outcome of OUTCOME_RAILS) {
      const stageOutcome = jobs.filter(
        (j) => j.status === outcome && j.interviewCount === round
      );
      cumulativeByOutcome[outcome].push(...stageOutcome);

      if (cumulativeByOutcome[outcome].length > 0) {
        addNode({
          id: `${outcome}_${round}`,
          kind: outcome,
          interviewRound: round,
          stageJobs: stageOutcome,
          totalJobs: [...cumulativeByOutcome[outcome]],
        });
      }
    }
  }

  const links: GraphLink[] = [];
  const nodesById = new Map(nodes.map((n) => [n.id, n]));
  const addLink = createLinkAdder(links, nodesById, jobs.length);

  addLink("saved", "applied", "applied", appliedTotal.length);

  const firstInterview = nodesById.get("interviewed_1");
  if (firstInterview) {
    addLink(
      "applied",
      "interviewed_1",
      "interviewed",
      firstInterview.totalJobs.length
    );
  }

  for (let round = 1; round < maxInterviews; round++) {
    const nextId = `interviewed_${round + 1}`;
    const nextNode = nodesById.get(nextId);
    if (nextNode) {
      addLink(
        `interviewed_${round}`,
        nextId,
        "interviewed",
        nextNode.totalJobs.length
      );
    }
  }

  for (let round = 0; round <= maxInterviews; round++) {
    const sourceId = round === 0 ? "applied" : `interviewed_${round}`;

    for (const outcome of OUTCOME_RAILS) {
      const targetId = `${outcome}_${round}`;
      const node = nodesById.get(targetId);
      if (!node) continue;

      addLink(sourceId, targetId, outcome, node.stageJobs.length);

      if (round > 0) {
        const prevId = `${outcome}_${round - 1}`;
        const prevNode = nodesById.get(prevId);
        if (prevNode) {
          addLink(prevId, targetId, outcome, prevNode.totalJobs.length);
        }
      }
    }
  }

  return {
    nodes,
    links,
    width: calculateWidth(),
    height: GRAPH_HEIGHT,
  };
};
