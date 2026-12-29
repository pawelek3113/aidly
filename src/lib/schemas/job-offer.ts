import {
  jobCompany,
  jobOffer,
  jobOfferAddress,
  jobSalary,
  salaryCurrency,
  skill,
} from "@/server/db/schema/tables";
import { INITIAL_STATUS } from "@/types";
import { isBefore, startOfToday } from "date-fns";
import { createInsertSchema } from "drizzle-orm/zod";
import z, { boolean, type ZodType } from "zod";
import { emptyToNull, SalaryDraft, SalaryOutput } from "../jobs/salary-helpers";

export const companySchema = createInsertSchema(jobCompany, {
  name: (s) =>
    s
      .trim()
      .min(1, "jobs.create.errors.company.name.required")
      .max(50, "jobs.create.errors.company.name.too_long"),
})
  .omit({
    id: true,
  })
  .extend({ id: z.uuid().optional() });

export const addressSchema = createInsertSchema(jobOfferAddress, {
  city: (s) => s.trim().max(170, "jobs.create.errors.address.city.too_long"),
  country: (s) =>
    s.trim().max(50, "jobs.create.errors.address.country.too_long"),
  street: (s) =>
    s.trim().max(100, "jobs.create.errors.address.street.too_long"),
  streetNumber: (s) =>
    s.trim().max(10, "jobs.create.errors.address.streetNumber.too_long"),
  apartmentNumber: (s) =>
    s.trim().max(10, "jobs.create.errors.address.apartmentNumber.too_long"),
}).omit({
  id: true,
});

export const currencySchema = createInsertSchema(salaryCurrency, {
  currency: () =>
    z
      .string({ error: "jobs.create.errors.offer.currency.required" })
      .trim()
      .min(1, "jobs.create.errors.offer.currency.required")
      .regex(/^[A-Z]{3}$/, "jobs.create.errors.offer.currency.invalid"),
});

export const salarySchema = createInsertSchema(jobSalary, {
  value: () =>
    z
      .int32({ error: "jobs.create.errors.offer.salary.required" })
      .min(0, "jobs.create.errors.offer.salary.minValue"),
})
  .omit({
    id: true,
    currencyId: true,
    jobId: true,
  })
  .extend({ currency: currencySchema });

export const salaryFormSchema = salarySchema.nullable();

export const salaryFieldSchema = z.preprocess(
  emptyToNull,
  salaryFormSchema
) as ZodType<SalaryOutput, SalaryDraft>;

export const skillsSchema = createInsertSchema(skill, {
  title: (s) =>
    s
      .trim()
      .min(1, "jobs.create.errors.skills.minLength")
      .max(20, "jobs.create.errors.skills.maxLength"),
})
  .array()
  .nullable();

export const createJobOfferSchema = createInsertSchema(jobOffer, {
  status: (s) => s.default(INITIAL_STATUS),
  role: (s) =>
    s
      .trim()
      .min(1, "jobs.create.errors.offer.role.required")
      .max(80, "jobs.create.errors.offer.role.too_long"),
  url: z
    .string()
    .trim()
    .pipe(
      z.union([
        z
          .url({
            protocol: /^https?$/,
            error: "jobs.create.errors.offer.url.not_url",
          })
          .max(2000),
        z.literal("").transform(() => null),
      ])
    )
    .nullable()
    .default(null),
  notes: (s) =>
    s
      .trim()
      .max(300, "jobs.create.errors.offer.notes.maxLength")
      .transform((v) => (v === "" ? null : v))
      .nullable()
      .default(null),
  interviewCount: (i) =>
    i
      .min(0, "jobs.create.errors.offer.interview.count.minValue")
      .max(50, "jobs.create.errors.offer.interview.count.maxValue")
      .nullable()
      .transform((v) => v ?? 0),
  feedback: (s) =>
    s
      .trim()
      .max(3000, "jobs.create.errors.offer.feedback.too_long")
      .transform((v) => (v === "" ? null : v))
      .nullable()
      .default(null),
})
  .omit({
    id: true,
    userId: true,
    addressId: true,
    companyId: true,
    createdAt: true,
    updatedAt: true,
    portal: true,
  })
  .extend({
    company: companySchema,
    address: addressSchema,
    salary: salaryFieldSchema,
    skills: skillsSchema,
    hasApplied: boolean().default(false),
    interviewHappened: boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.expirationDate && isBefore(data.expirationDate, startOfToday())) {
      ctx.addIssue({
        code: "custom",
        path: ["expirationDate"],
        message: "jobs.create.errors.offer.expirationDate.beforeToday",
      });
    }

    if (!data.hasApplied) {
      // before application, status = "saved"
      if (data.status !== "saved") {
        ctx.addIssue({
          code: "custom",
          path: ["status"],
          message: "jobs.create.errors.offer.status.incorrect.before_appl",
        });
      }
      if (data.interviewHappened || (data.interviewCount ?? 0) !== 0) {
        ctx.addIssue({
          code: "custom",
          path: ["interviewHappened"],
          message: "jobs.create.errors.offer.interview.impossible_before_appl",
        });
      }
      if (data.feedback) {
        ctx.addIssue({
          code: "custom",
          path: ["feedback"],
          message: "jobs.create.errors.offer.feedback.impossible_before_appl",
        });
      }
      return;
    }

    // after application, status = "applied"

    if (data.status === "saved") {
      ctx.addIssue({
        code: "custom",
        path: ["status"],
        message: "jobs.create.errors.offer.status.incorrect.after_appl",
      });
    }

    if (data.interviewHappened) {
      if (data.interviewCount == null || data.interviewCount < 1) {
        ctx.addIssue({
          code: "custom",
          path: ["interviewCount"],
          message: "jobs.create.errors.offer.interview.count.required",
        });
      }
    } else {
      if ((data.interviewCount ?? 0) !== 0) {
        ctx.addIssue({
          code: "custom",
          path: ["interviewCount"],
          message: "jobs.create.errors.offer.interview.count.impossible",
        });
      }
      if (data.status === "interviewed") {
        ctx.addIssue({
          code: "custom",
          path: ["status"],
          message:
            "jobs.create.errors.offer.status.incorrect.interview_not_happened",
        });
      }
    }
  });

export type JobOfferFormInput = z.input<typeof createJobOfferSchema>;
export type CreateJobOfferInput = z.infer<typeof createJobOfferSchema>;
