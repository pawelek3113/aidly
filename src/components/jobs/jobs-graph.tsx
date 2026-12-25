"use client";

import { Jobs } from "@/trpc/routers/jobs";
import { useTranslations } from "next-intl";

type JobsGraphProps = {
  jobs: Jobs;
};

export const JobsGraph = ({ jobs: _j }: JobsGraphProps) => {
  const _t = useTranslations("");

  return <div></div>;
};
