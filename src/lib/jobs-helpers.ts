import { Status } from "@/server/db/schema/tables";
import { isTerminalStatus } from "./is-terminal-job-status";

type ResolveStatusProps = {
  hasApplied: boolean;
  interviewHappened: boolean;
  interviewCount: number;
  status: Status;
};

export const resolveJobApplicationState = ({
  hasApplied,
  interviewHappened,
  interviewCount,
  status,
}: ResolveStatusProps): { status: Status; interviewCount: number } => {
  if (!hasApplied) {
    return { status: "saved", interviewCount: 0 };
  }
  if (isTerminalStatus(status)) {
    return { status, interviewCount: interviewHappened ? interviewCount : 0 };
  }
  if (interviewHappened) {
    return { status: "interviewed", interviewCount };
  }

  return { status: "applied", interviewCount: 0 };
};
