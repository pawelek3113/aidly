"use client";

import { FormSection } from "@/components/shared/form-section";
import { TranslatedFieldError } from "@/components/shared/translated-field-error";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { type JobOfferFormInput } from "@/lib/schemas/job-offer";
import { workModeEnum } from "@/server/db/schema/enums";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import { WORK_MODE_LABELS_ICONS } from "../constants";
import { DetailTile } from "../detail-tile";

export const WorkStyleSection = () => {
  const t = useTranslations();
  const { control } = useFormContext<JobOfferFormInput>();

  return (
    <FormSection<JobOfferFormInput>
      fields={["workMode", "address"]}
      heading={t("jobs.create.form.labels.workStyle")}
      rightArrow
      clickable
      contentClassName="flex-col gap-4"
    >
      <Controller
        name="workMode"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend variant="label">
              {t("jobs.create.form.labels.workMode")}
            </FieldLegend>

            <RadioGroup
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              className="flex flex-row flex-wrap justify-center gap-4 md:justify-start"
            >
              {workModeEnum.enumValues.map((mode) => (
                <DetailTile
                  key={mode}
                  checked={mode === field.value}
                  onCheckedChange={(_checked) => field.onChange(mode)}
                  id={`${field.name}_${mode}`}
                  aria-invalid={fieldState.invalid}
                  label={t(WORK_MODE_LABELS_ICONS[mode].label)}
                  icon={WORK_MODE_LABELS_ICONS[mode].icon}
                />
              ))}
            </RadioGroup>
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </FieldSet>
        )}
      />

      <FormSection<JobOfferFormInput>
        fields={["address"]}
        heading={t("jobs.create.form.labels.address.sectionHeading")}
        rightArrow
        clickable
        className="border-chocolate-muted rounded-4xl border-x-4 px-4 py-2"
        contentClassName="gap-4"
        headingClassName="text-xl"
      >
        <div className="flex flex-col gap-4 md:flex-row">
          <Controller
            name="address.city"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="address.city">
                  {t("jobs.create.form.labels.address.city")}
                </FieldLabel>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  id="address.city"
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                  placeholder={t("jobs.create.form.placeholders.address.city")}
                />
                {fieldState.invalid && (
                  <TranslatedFieldError error={fieldState.error} />
                )}
              </Field>
            )}
          />
          <Controller
            name="address.country"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="address.country">
                  {t("jobs.create.form.labels.address.country")}
                </FieldLabel>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  id="address.country"
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                  placeholder={t(
                    "jobs.create.form.placeholders.address.country"
                  )}
                />
                {fieldState.invalid && (
                  <TranslatedFieldError error={fieldState.error} />
                )}
              </Field>
            )}
          />
        </div>
        <Controller
          name="address.street"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="address.street">
                {t("jobs.create.form.labels.address.street")}
              </FieldLabel>
              <Input
                {...field}
                value={field.value ?? ""}
                id="address.street"
                autoComplete="off"
                aria-invalid={fieldState.invalid}
                placeholder={t("jobs.create.form.placeholders.address.street")}
              />
              {fieldState.invalid && (
                <TranslatedFieldError error={fieldState.error} />
              )}
            </Field>
          )}
        />
        <div className="flex flex-col gap-4 md:flex-row">
          <Controller
            name="address.streetNumber"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="address.streetNumber">
                  {t("jobs.create.form.labels.address.streetNumber")}
                </FieldLabel>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  id="address.streetNumber"
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                  placeholder={t(
                    "jobs.create.form.placeholders.address.streetNumber"
                  )}
                />
                {fieldState.invalid && (
                  <TranslatedFieldError error={fieldState.error} />
                )}
              </Field>
            )}
          />
          <Controller
            name="address.apartmentNumber"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="address.apartmentNumber">
                  {t("jobs.create.form.labels.address.apartmentNumber")}
                </FieldLabel>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  id="address.apartmentNumber"
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                  placeholder={t(
                    "jobs.create.form.placeholders.address.apartmentNumber"
                  )}
                />
                {fieldState.invalid && (
                  <TranslatedFieldError error={fieldState.error} />
                )}
              </Field>
            )}
          />
        </div>
      </FormSection>
    </FormSection>
  );
};
