"use client";

import { FormSection } from "@/components/shared/form-section";
import { TranslatedFieldError } from "@/components/shared/translated-field-error";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";
import { type JobOfferFormInput } from "@/lib/schemas/job-offer";
import { jobContractEnum, jobLevelEnum } from "@/server/db/schema/enums";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import { CONTRACT_LABELS_ICONS, LEVEL_LABELS_ICONS } from "../constants";
import { DetailTile } from "../detail-tile";

export const RoleCharacteristicsSection = () => {
  const t = useTranslations();
  const { control } = useFormContext<JobOfferFormInput>();

  return (
    <FormSection<JobOfferFormInput>
      fields={["contract", "level"]}
      heading={t("jobs.create.form.labels.roleCharacteristics")}
      rightArrow
      clickable
      contentClassName="flex-col gap-4"
    >
      <Controller
        name="contract"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid} className="max-w-fit">
            <FieldLegend variant="label">
              {t("jobs.create.form.labels.contract")}
            </FieldLegend>

            <RadioGroup
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              className="flex w-full flex-row flex-wrap justify-center gap-4 md:justify-start"
            >
              {jobContractEnum.enumValues.map((c) => (
                <DetailTile
                  key={c}
                  checked={c === field.value}
                  onCheckedChange={(_checked) => field.onChange(c)}
                  id={`${field.name}_${c}`}
                  aria-invalid={fieldState.invalid}
                  label={t(CONTRACT_LABELS_ICONS[c].label)}
                  icon={CONTRACT_LABELS_ICONS[c].icon}
                />
              ))}
            </RadioGroup>
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </FieldSet>
        )}
      />
      <Controller
        name="level"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend variant="label">
              {t("jobs.create.form.labels.level")}
            </FieldLegend>

            <RadioGroup
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              className="flex flex-row flex-wrap justify-center gap-4 md:justify-start"
            >
              {jobLevelEnum.enumValues.map((l) => (
                <DetailTile
                  key={l}
                  checked={l === field.value}
                  onCheckedChange={(_checked) => field.onChange(l)}
                  id={`${field.name}_${l}`}
                  aria-invalid={fieldState.invalid}
                  label={t(LEVEL_LABELS_ICONS[l].label)}
                  icon={LEVEL_LABELS_ICONS[l].icon}
                />
              ))}
            </RadioGroup>
            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </FieldSet>
        )}
      />
    </FormSection>
  );
};
