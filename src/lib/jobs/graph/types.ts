import { Status as JobOfferStatus } from "@/server/db/schema/tables";
import { Jobs } from "@/trpc/routers/jobs";

export const OUTCOME_RAILS = ["ghosted", "hired", "rejected"] as const;
export type OutcomeRail = (typeof OUTCOME_RAILS)[number];

export type GraphNode = {
  id: string;
  kind: JobOfferStatus;
  interviewRound: number | null; // interview round number (0..N), null for saved/applied
  coords: {
    x: number;
    y: number;
  };
  stageJobs: Jobs;
  totalJobs: Jobs;
};

export type GraphLink = {
  id: string;
  sourceId: string;
  targetId: string;
  kind: JobOfferStatus;
  path: string;
  thickness: number;
  count: number;
};

export type JobGraph = {
  nodes: GraphNode[];
  links: GraphLink[];
  width: number;
  height: number;
};
