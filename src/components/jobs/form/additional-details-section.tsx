"use client";

import { FormSection } from "@/components/shared/form-section";
import { TranslatedFieldError } from "@/components/shared/translated-field-error";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { type JobOfferFormInput } from "@/lib/schemas/job-offer";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";

export const AdditionalDetailsSection = () => {
  const t = useTranslations();
  const { control } = useFormContext<JobOfferFormInput>();

  return (
    <FormSection<JobOfferFormInput>
      fields={["notes", "expirationDate"]}
      heading={t("jobs.create.form.labels.additionalDetails")}
      rightArrow
      clickable
      contentClassName="flex-col gap-4"
    >
      <Controller
        name="notes"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="notes">
              {t("jobs.create.form.labels.notes")}
            </FieldLabel>
            <Textarea
              {...field}
              value={field.value ?? ""}
              id="notes"
              aria-invalid={fieldState.invalid}
              className="resize-y"
            />
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />
      <Controller
        name="expirationDate"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="w-fit">
            <FieldLabel htmlFor="date-picker-simple">
              {t("jobs.create.form.labels.expirationDate.label")}
            </FieldLabel>
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    id="date-picker-simple"
                    className="justify-start font-normal"
                  >
                    {field.value ? (
                      format(field.value, "PPP")
                    ) : (
                      <span>
                        {t(
                          "jobs.create.form.labels.expirationDate.placeholder"
                        )}
                      </span>
                    )}
                  </Button>
                }
              />
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  // TODO: accept only future dates here, and on the backend (schema)
                  mode="single"
                  selected={field.value ?? undefined}
                  onSelect={field.onChange}
                  defaultMonth={field.value ?? undefined}
                />
              </PopoverContent>
            </Popover>
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />
    </FormSection>
  );
};
