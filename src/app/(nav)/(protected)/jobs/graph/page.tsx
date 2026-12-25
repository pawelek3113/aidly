import { JobsGraphPage } from "@/components/jobs/jobs-graph-page";
import { HydrateClient, prefetch, trpc } from "@/trpc/server";
import { Suspense } from "react";

const JobGraphPage = () => {
  prefetch(trpc.jobs.getAll.queryOptions());
  return (
    <HydrateClient>
      <Suspense>
        <JobsGraphPage />
      </Suspense>
    </HydrateClient>
  );
};
export default JobGraphPage;
