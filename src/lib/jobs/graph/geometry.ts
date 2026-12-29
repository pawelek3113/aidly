import { Status as JobOfferStatus } from "@/server/db/schema/tables";
import { type GraphNode } from "./types";

export const PADDING = 80;
export const COL_GAP = 200;
export const LANE_GAP = 110;
export const GHOSTED_Y = PADDING;
export const HIRED_Y = PADDING + LANE_GAP;
export const MID_Y = PADDING + LANE_GAP * 2;
export const REJECTED_Y = PADDING + LANE_GAP * 3;
export const GRAPH_HEIGHT = REJECTED_Y + PADDING;

export const MIN_STROKE = 4;
export const MAX_STROKE = 40;
export const NODE_RADIUS = 24;

export const getNodeCoords = (
  kind: JobOfferStatus,
  interviewRound: number | null
): GraphNode["coords"] => {
  const round = interviewRound ?? 0;

  switch (kind) {
    case "saved":
      return { x: PADDING, y: MID_Y };
    case "applied":
      return { x: PADDING + COL_GAP, y: MID_Y };
    case "interviewed":
      return { x: PADDING + (round + 1) * COL_GAP, y: MID_Y };
    case "ghosted":
      return { x: PADDING + (round + 1.5) * COL_GAP, y: GHOSTED_Y };
    case "hired":
      return { x: PADDING + (round + 1.5) * COL_GAP, y: HIRED_Y };
    case "rejected":
      return { x: PADDING + (round + 1.5) * COL_GAP, y: REJECTED_Y };
  }
};

export const scaleThickness = (count: number, maxCount: number): number => {
  if (maxCount <= 1) {
    return MIN_STROKE;
  }

  const ratio = Math.min(1, Math.max(0, count / maxCount));
  return MIN_STROKE + ratio * (MAX_STROKE - MIN_STROKE);
};

export const buildBezierPath = (
  from: GraphNode["coords"],
  to: GraphNode["coords"]
): string => {
  const midX = (from.x + to.x) / 2;
  return `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`;
};
