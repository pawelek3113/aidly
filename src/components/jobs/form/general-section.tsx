"use client";

import { useDebounce } from "@/components/hooks/use-debounce";
import { FormSection } from "@/components/shared/form-section";
import { TranslatedFieldError } from "@/components/shared/translated-field-error";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type JobOfferFormInput } from "@/lib/schemas/job-offer";
import { useTRPC } from "@/trpc/client";
import { type SearchedCompany } from "@/trpc/routers/jobs";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

export const GeneralSection = () => {
  const t = useTranslations();
  const trpc = useTRPC();
  const { control, setValue } = useFormContext<JobOfferFormInput>();

  const [openCompany, setOpenCompany] = useState(false);

  const companyName = useWatch({ control, name: "company.name" });
  const companyId = useWatch({ control, name: "company.id" });
  const debouncedCompanyName = useDebounce(companyName, 250);

  const { data: searchCompanies = [] } = useQuery(
    trpc.jobs.searchCompany.queryOptions(
      { name: debouncedCompanyName },
      {
        placeholderData: keepPreviousData,
        staleTime: 5 * 60 * 1000,
      }
    )
  );

  const selectedCompany =
    searchCompanies.find((c) => c.id === companyId) ?? null;

  return (
    <FormSection<JobOfferFormInput>
      fields={["role", "url", "company"]}
      heading={t("jobs.create.form.labels.general")}
      rightArrow
      clickable
      contentClassName="flex-col gap-4"
    >
      <Controller
        name="role"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="role">
              {t("jobs.create.form.labels.role")}
            </FieldLabel>
            <Input
              {...field}
              id="role"
              autoComplete="off"
              aria-invalid={fieldState.invalid}
              placeholder={t("jobs.create.form.placeholders.role")}
            />
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />
      <Controller
        name="url"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="url">
              {t("jobs.create.form.labels.url")}
            </FieldLabel>
            <Input
              {...field}
              value={field.value ?? ""}
              id="url"
              autoComplete="off"
              aria-invalid={fieldState.invalid}
              placeholder={t("jobs.create.form.placeholders.url")}
            />
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />
      <Controller
        name="company.name"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="company.name">
              {t("jobs.create.form.labels.companyName")}
            </FieldLabel>
            <Combobox
              open={openCompany && searchCompanies.length > 0}
              onOpenChange={setOpenCompany}
              value={selectedCompany}
              filter={null}
              items={searchCompanies}
              itemToStringLabel={(c: SearchedCompany) => c.name}
              inputValue={field.value ?? ""}
              onInputValueChange={(text, details) => {
                if (details.reason !== "input-change") return;
                field.onChange(text);
                setValue("company.id", undefined);
              }}
              onValueChange={(company: SearchedCompany | null) => {
                if (company) {
                  setValue("company.id", company.id);
                  field.onChange(company.name);
                }
              }}
            >
              <ComboboxInput
                id={field.name}
                onBlur={field.onBlur}
                autoComplete="off"
                aria-invalid={fieldState.invalid}
                placeholder={t(
                  "jobs.create.form.placeholders.companyName.name"
                )}
              />
              <ComboboxContent>
                <ComboboxList>
                  {(company: SearchedCompany) => (
                    <ComboboxItem key={company.id} value={company}>
                      {company.name}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />
    </FormSection>
  );
};
