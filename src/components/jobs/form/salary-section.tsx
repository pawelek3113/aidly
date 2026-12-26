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
import { type SearchedCurrency } from "@/trpc/routers/jobs";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

export const SalarySection = () => {
  const t = useTranslations();
  const trpc = useTRPC();
  const { control, setValue } = useFormContext<JobOfferFormInput>();

  const [openCurrency, setOpenCurrency] = useState(false);

  const currency =
    useWatch({ control, name: "salary.currency.currency" }) ?? "";
  const currencyId = useWatch({ control, name: "salary.currency.id" });
  const debouncedCurrency = useDebounce(currency, 250);

  const { data: searchCurrencies = [] } = useQuery(
    trpc.jobs.searchCurrency.queryOptions(
      { currency: debouncedCurrency },
      {
        placeholderData: keepPreviousData,
        staleTime: 5 * 60 * 1000,
      }
    )
  );

  const selectedCurrency =
    searchCurrencies.find((c) => c.id === currencyId) ?? null;

  return (
    <FormSection<JobOfferFormInput>
      fields={["salary"]}
      heading={t("jobs.create.form.labels.salary.heading")}
      rightArrow
      clickable
      contentClassName="flex-row gap-4"
    >
      <Controller
        name="salary.value"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:max-w-fit">
            <FieldLabel htmlFor={field.name}>
              {t("jobs.create.form.labels.salary.value.label")}
            </FieldLabel>

            <Input
              {...field}
              onChange={(e) => {
                const v = e.target.valueAsNumber;
                field.onChange(Number.isNaN(v) ? null : v);
              }}
              value={field.value ?? ""}
              id={field.name}
              autoComplete="off"
              aria-invalid={fieldState.invalid}
              type="number"
              step={500}
            />

            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />
      <Controller
        name="salary.currency.currency"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:max-w-fit">
            <FieldLabel htmlFor={field.name}>
              {t("jobs.create.form.labels.salary.currency.label")}
            </FieldLabel>
            <Combobox
              open={openCurrency && searchCurrencies.length > 0}
              onOpenChange={setOpenCurrency}
              value={selectedCurrency}
              filter={null}
              items={searchCurrencies}
              itemToStringLabel={(c: SearchedCurrency) => c.currency}
              inputValue={field.value ?? ""}
              onInputValueChange={(text, details) => {
                if (details.reason !== "input-change") return;
                field.onChange(text);
                setValue("salary.currency.id", undefined);
              }}
              onValueChange={(curr: SearchedCurrency | null) => {
                if (curr) {
                  setValue("salary.currency.id", curr.id);
                  field.onChange(curr.currency);
                }
              }}
            >
              <ComboboxInput
                id={field.name}
                onBlur={field.onBlur}
                autoComplete="off"
                aria-invalid={fieldState.invalid}
                placeholder={t("jobs.create.form.placeholders.salary.currency")}
              />
              <ComboboxContent>
                <ComboboxList>
                  {(curr: SearchedCurrency) => (
                    <ComboboxItem key={curr.id} value={curr}>
                      {curr.currency}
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
