"use client";

import { Section } from "@/components/shared/section";
import { TranslatedFieldError } from "@/components/shared/translated-field-error";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { isTerminalStatus } from "@/lib/jobs/is-terminal-status";
import { type JobOfferFormInput } from "@/lib/schemas/job-offer";
import { offerStatusEnum } from "@/server/db/schema/enums";
import { useTranslations } from "next-intl";
import {
  Controller,
  useFormContext,
  useFormState,
  useWatch,
} from "react-hook-form";
import { TERMINAL_STATUS_LABELS_ICONS } from "../constants";
import { DetailTile } from "../detail-tile";

export const ApplicationSection = () => {
  const t = useTranslations();
  const { control, setValue, resetField, getValues } =
    useFormContext<JobOfferFormInput>();
  const { errors } = useFormState({ control });

  const hasApplied = useWatch({ control, name: "hasApplied" });
  const interviewHappened = useWatch({ control, name: "interviewHappened" });

  return (
    <Section
      className="border-chocolate-border bg-chocolate-muted gap-5 rounded-4xl border-8 p-7 px-9"
      heading={t("jobs.create.form.labels.application.heading")}
      nonExpandable
      headingClassName="text-brand-secondary"
      contentClassName="gap-4"
    >
      <Controller
        name="hasApplied"
        control={control}
        render={({ field, fieldState }) => (
          <Field
            data-invalid={fieldState.invalid}
            className="max-w-fit flex-row items-center gap-4"
          >
            <FieldLabel htmlFor="hasApplied">
              {t("jobs.create.form.labels.application.hasApplied")}
            </FieldLabel>
            <Switch
              id="hasApplied"
              ref={field.ref}
              onBlur={field.onBlur}
              checked={field.value}
              onCheckedChange={(checked) => {
                field.onChange(checked);
                if (!checked) {
                  resetField("interviewHappened");
                  resetField("interviewCount");
                  resetField("status");
                  return;
                }
                setValue("status", "applied");
              }}
            />

            {fieldState.invalid && (
              <TranslatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />

      {hasApplied && (
        <>
          <Controller
            name="interviewHappened"
            control={control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="max-w-fit flex-row items-center gap-4"
              >
                <FieldLabel htmlFor="interviewHappened">
                  {t("jobs.create.form.labels.application.interview.happened")}
                </FieldLabel>
                <Switch
                  id="interviewHappened"
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked);
                    setValue("interviewCount", Number(checked), {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    });
                    const currentStatus = getValues("status") ?? "saved";
                    if (!isTerminalStatus(currentStatus)) {
                      setValue("status", checked ? "interviewed" : "applied", {
                        shouldValidate: true,
                      });
                    }
                  }}
                />
              </Field>
            )}
          />

          {interviewHappened && (
            <Controller
              name="interviewCount"
              control={control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="max-w-fit items-center gap-3"
                >
                  <div className="flex flex-row gap-4">
                    <FieldLabel htmlFor="interviewCount">
                      {t("jobs.create.form.labels.application.interview.count")}
                    </FieldLabel>

                    <Input
                      {...field}
                      onChange={(e) => {
                        const v = e.target.valueAsNumber;
                        field.onChange(Number.isNaN(v) ? null : v);
                      }}
                      value={field.value ?? ""}
                      id="interviewCount"
                      autoComplete="off"
                      aria-invalid={fieldState.invalid}
                      placeholder="1"
                      type="number"
                      className="w-16"
                    />
                  </div>
                  {fieldState.invalid && (
                    <TranslatedFieldError error={fieldState.error} />
                  )}
                </Field>
              )}
            />
          )}

          <Controller
            name="status"
            control={control}
            render={({ field, fieldState }) => (
              <FieldSet data-invalid={fieldState.invalid} className="max-w-fit">
                <FieldLegend variant="label">
                  {t("jobs.create.form.labels.application.status")}
                </FieldLegend>

                <div
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                  className="flex flex-row flex-wrap justify-center gap-4 md:justify-start"
                >
                  {offerStatusEnum.enumValues
                    .filter((v) => isTerminalStatus(v))
                    .map((s) => (
                      <DetailTile
                        key={s}
                        checked={s === field.value}
                        onCheckedChange={(checked) => {
                          field.onChange(
                            checked
                              ? s
                              : interviewHappened
                                ? "interviewed"
                                : "applied"
                          );
                        }}
                        id={`${field.name}_${s}`}
                        aria-invalid={fieldState.invalid}
                        label={t(TERMINAL_STATUS_LABELS_ICONS[s].label)}
                        icon={TERMINAL_STATUS_LABELS_ICONS[s].icon}
                      />
                    ))}
                </div>
              </FieldSet>
            )}
          />
          <Controller
            name="feedback"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="feedback">
                  {t("jobs.create.form.labels.application.feedback")}
                </FieldLabel>
                <Textarea
                  {...field}
                  id="feedback"
                  value={field.value ?? ""}
                  aria-invalid={fieldState.invalid}
                  className="resize-y"
                />
                {fieldState.invalid && (
                  <TranslatedFieldError error={fieldState.error} />
                )}
              </Field>
            )}
          />
        </>
      )}
      {errors.status && <TranslatedFieldError error={errors.status} />}
    </Section>
  );
};
