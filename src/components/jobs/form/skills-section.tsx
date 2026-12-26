"use client";

import { useDebounce } from "@/components/hooks/use-debounce";
import { FormSection } from "@/components/shared/form-section";
import { TranslatedFieldError } from "@/components/shared/translated-field-error";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox";
import { Field, FieldLabel } from "@/components/ui/field";
import { type JobOfferFormInput } from "@/lib/schemas/job-offer";
import { useTRPC } from "@/trpc/client";
import { type SearchedSkill } from "@/trpc/routers/jobs";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

export const SkillsSection = () => {
  const t = useTranslations();
  const trpc = useTRPC();
  const { control } = useFormContext<JobOfferFormInput>();

  const [openSkills, setOpenSkills] = useState(false);
  const [searchedSkill, setSearchedSkill] = useState("");
  const debouncedSkill = useDebounce(searchedSkill, 250);

  const { data: searchSkills = [] } = useQuery(
    trpc.jobs.searchSkill.queryOptions(
      { title: debouncedSkill },
      {
        enabled: debouncedSkill.length >= 1,
        placeholderData: keepPreviousData,
        staleTime: 5 * 60 * 1000,
      }
    )
  );

  return (
    <FormSection<JobOfferFormInput>
      fields={["skills"]}
      heading={t("jobs.create.form.labels.skills.heading")}
      rightArrow
      clickable
      contentClassName="flex flex-row flex-wrap gap-1"
    >
      <Controller
        name="skills"
        control={control}
        render={({ field, fieldState }) => {
          const selected = (field.value ?? []) as SearchedSkill[];

          const typed = searchedSkill.trim();
          const hasExact = searchSkills.some(
            (s) => s.title.toLowerCase() === typed.toLowerCase()
          );

          const items =
            typed && !hasExact
              ? [...searchSkills, { title: typed }]
              : searchSkills;

          return (
            <Field data-invalid={fieldState.invalid} className="max-w-fit">
              <FieldLabel htmlFor={field.name}>
                {t("jobs.create.form.labels.skills.label")}
              </FieldLabel>
              <Combobox
                open={openSkills && searchedSkill.length > 0}
                onOpenChange={setOpenSkills}
                multiple
                filter={null}
                items={items}
                itemToStringLabel={(s: SearchedSkill) => s.title}
                isItemEqualToValue={(a: SearchedSkill, b: SearchedSkill) =>
                  a.title.toLowerCase() === b.title.toLowerCase()
                }
                inputValue={searchedSkill}
                onInputValueChange={(text, details) => {
                  if (details.reason !== "input-change") return;
                  setSearchedSkill(text);
                }}
                value={selected}
                onValueChange={(v: SearchedSkill[]) => {
                  field.onChange(v);
                  setSearchedSkill("");
                }}
              >
                <ComboboxChips>
                  <ComboboxValue>
                    {(selectedValues: SearchedSkill[]) =>
                      selectedValues.map((s) => (
                        <ComboboxChip key={s.title}>{s.title}</ComboboxChip>
                      ))
                    }
                  </ComboboxValue>
                  <ComboboxChipsInput
                    id={field.name}
                    onBlur={field.onBlur}
                    autoComplete="off"
                  />
                </ComboboxChips>
                <ComboboxContent>
                  <ComboboxList>
                    {(s: SearchedSkill) => (
                      <ComboboxItem key={s.title} value={s}>
                        {s.id
                          ? s.title
                          : t("jobs.create.form.labels.skills.prompt", {
                              title: s.title,
                            })}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>

              {fieldState.invalid && (
                <TranslatedFieldError error={fieldState.error} />
              )}
            </Field>
          );
        }}
      />
    </FormSection>
  );
};
