import { Job } from "@/trpc/routers/jobs";

let nextId = 1;

export const makeJob = (overrides: Partial<Job> = {}): Job => {
  const id = `job-${nextId++}`;
  const companyId = `company-${id}`;
  const ts = new Date("2005-04-02T21:37:00.000Z");

  return {
    id,
    role: "T-Virus Specialist",
    companyId,
    url: null,
    portal: null,
    notes: null,
    addressId: null,
    workMode: "remote",
    interviewCount: 0,
    status: "saved",
    contract: "employment",
    level: "senior",
    isFavorite: false,
    feedback: null,
    expirationDate: null,
    image: null,
    userId: "user-1",
    createdAt: ts,
    updatedAt: ts,
    jobCompany: {
      id: companyId,
      name: "Umbrella",
      image: null,
    },
    jobOfferAddress: null,
    salary: null,
    skills: [],
    ...overrides,
  };
};
