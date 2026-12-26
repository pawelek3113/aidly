import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  jobContractEnum,
  jobLevelEnum,
  offerStatusEnum,
  workModeEnum,
} from "../enums";
import { user } from "./auth";

export const salaryCurrency = pgTable(
  "salary_currency",
  {
    id: uuid().primaryKey().defaultRandom(),
    currency: text().notNull().unique(),
  },
  (t) => [check("salary_currency_iso_code", sql`${t.currency} ~ '^[A-Z]{3}$'`)]
);

export const jobSalary = pgTable(
  "job_salary",
  {
    id: uuid().primaryKey().defaultRandom(),
    value: integer().notNull(),
    currencyId: uuid("currency_id")
      .notNull()
      .references(() => salaryCurrency.id, { onDelete: "restrict" }),
    jobId: uuid("job_id")
      .unique()
      .references(() => jobOffer.id, {
        onDelete: "cascade",
      })
      .notNull(),
  },
  (t) => [check("job_salary_value_non_negative", sql`${t.value} >= 0`)]
);

export const jobCompany = pgTable(
  "job_company",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    image: text(),
  },
  (t) => [
    check("job_company_name_not_empty", sql`length(trim(${t.name})) > 0`),
    uniqueIndex("job_company_name_lower_idx").on(sql`lower(${t.name})`),
  ]
);

export const jobOfferAddress = pgTable(
  "job_offer_address",
  {
    id: uuid().primaryKey().defaultRandom(),
    street: text("street"),
    streetNumber: text("street_number"),
    apartmentNumber: text("apartment_number"),
    city: text("city"),
    country: text("country"),
  },
  (t) => [
    check(
      "job_offer_address_not_empty",
      sql`num_nonnulls(${t.street}, ${t.streetNumber}, ${t.apartmentNumber}, ${t.city}, ${t.country}) > 0`
    ),
  ]
);

export const skill = pgTable(
  "job_offer_skill",
  {
    id: uuid().primaryKey().defaultRandom(),
    title: text().notNull(),
    image: text(),
  },
  (t) => [
    check("skill_title_not_empty", sql`length(trim(${t.title})) > 0`),
    uniqueIndex("skill_title_lower_idx").on(sql`lower(${t.title})`),
  ]
);

export const jobOfferSkill = pgTable(
  "job_offer_skill_junc",
  {
    offerId: uuid("offer_id")
      .notNull()
      .references(() => jobOffer.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skill.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.offerId, t.skillId] })]
);

export const jobOffer = pgTable(
  "job_offer",
  {
    id: uuid().primaryKey().defaultRandom(),
    role: text().notNull(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => jobCompany.id, { onDelete: "restrict" }),
    url: text(),
    portal: text(),
    notes: text(),
    addressId: uuid("address_id").references(() => jobOfferAddress.id, {
      onDelete: "set null",
    }),

    workMode: workModeEnum("work_mode").default("remote").notNull(),
    interviewCount: integer("interview_count").default(0).notNull(),
    status: offerStatusEnum().default("saved").notNull(),

    contract: jobContractEnum().default("mandate").notNull(),
    level: jobLevelEnum().default("junior").notNull(),

    isFavorite: boolean("is_favorite").notNull().default(false),

    feedback: text(),
    expirationDate: timestamp("expiration_date", {
      withTimezone: true,
    }),
    image: text(),

    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (t) => [
    check(
      "job_offer_status_interview_count",
      sql`(${t.status} IN ('saved', 'applied') AND ${t.interviewCount} = 0) 
      OR (${t.status} = 'interviewed' AND ${t.interviewCount} >= 1) 
      OR (${t.status} IN ('rejected', 'hired', 'ghosted') AND ${t.interviewCount} >= 0)`
    ),
    check(
      "job_offer_feedback_requires_applied",
      sql`${t.status} != 'saved' OR ${t.feedback} IS NULL`
    ),
    check("job_offer_role_not_empty", sql`length(trim(${t.role})) > 0`),
  ]
);

export type WorkMode = (typeof workModeEnum.enumValues)[number];
export type Status = (typeof offerStatusEnum.enumValues)[number];
export type Contract = (typeof jobContractEnum.enumValues)[number];
export type Level = (typeof jobLevelEnum.enumValues)[number];
