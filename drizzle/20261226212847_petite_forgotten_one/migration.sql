ALTER TABLE "job_company" DROP CONSTRAINT "job_company_name_key";--> statement-breakpoint
ALTER TABLE "job_offer_skill" DROP CONSTRAINT "job_offer_skill_title_key";--> statement-breakpoint
CREATE UNIQUE INDEX "job_company_name_lower_idx" ON "job_company" (lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "skill_title_lower_idx" ON "job_offer_skill" (lower("title"));--> statement-breakpoint
ALTER TABLE "job_company" ADD CONSTRAINT "job_company_name_not_empty" CHECK (length(trim("name")) > 0);--> statement-breakpoint
ALTER TABLE "job_offer" ADD CONSTRAINT "job_offer_status_interview_count" CHECK (("status" IN ('saved', 'applied') AND "interview_count" = 0) 
      OR ("status" = 'interviewed' AND "interview_count" >= 1) 
      OR ("status" IN ('rejected', 'hired', 'ghosted') AND "interview_count" >= 0));--> statement-breakpoint
ALTER TABLE "job_offer" ADD CONSTRAINT "job_offer_feedback_requires_applied" CHECK ("status" != 'saved' OR "feedback" IS NULL);--> statement-breakpoint
ALTER TABLE "job_offer" ADD CONSTRAINT "job_offer_role_not_empty" CHECK (length(trim("role")) > 0);--> statement-breakpoint
ALTER TABLE "job_offer_address" ADD CONSTRAINT "job_offer_address_not_empty" CHECK (num_nonnulls("street", "street_number", "apartment_number", "city", "country") > 0);--> statement-breakpoint
ALTER TABLE "job_salary" ADD CONSTRAINT "job_salary_value_non_negative" CHECK ("value" >= 0);--> statement-breakpoint
ALTER TABLE "salary_currency" ADD CONSTRAINT "salary_currency_iso_code" CHECK ("currency" ~ '^[A-Z]{3}$');--> statement-breakpoint
ALTER TABLE "job_offer_skill" ADD CONSTRAINT "skill_title_not_empty" CHECK (length(trim("title")) > 0);