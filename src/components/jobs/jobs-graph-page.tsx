"use client";
import { useTranslations } from "next-intl";
import { BrandHeading } from "../brand/brand-heading";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { JobsGraph } from "./jobs-graph";

export const JobsGraphPage = () => {
  const t = useTranslations("jobs.graph");
  const trpc = useTRPC();
  const { data: jobs } = useSuspenseQuery(trpc.jobs.getAll.queryOptions());

  return (
    <div className="flex w-full flex-col gap-4 md:max-w-11/12">
      <BrandHeading text={t("heading")} variant="pageHeading" size="gigantic" />
      <JobsGraph jobs={jobs} />
    </div>
  );
};
