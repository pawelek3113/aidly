"use client";

import { useState } from "react";
import { FieldPath, FieldValues, get, useFormState } from "react-hook-form";
import { Section, type SectionProps } from "./section";

type FormSectionProps<T extends FieldValues = FieldValues> = Omit<
  SectionProps,
  "expanded" | "onExpandedChange"
> & {
  fields: readonly FieldPath<T>[];
};

export const FormSection = <T extends FieldValues = FieldValues>({
  fields,
  initialExpanded = true,
  ...props
}: FormSectionProps<T>) => {
  const [expanded, setExpanded] = useState(initialExpanded);
  const [prevSubmitCount, setPrevSubmitCount] = useState(0);
  const { errors, submitCount } = useFormState();

  const hasError = fields.some((name) => Boolean(get(errors, name)));

  if (submitCount !== prevSubmitCount) {
    setPrevSubmitCount(submitCount);
    if (hasError) {
      setExpanded(true);
    }
  }

  return (
    <Section {...props} expanded={expanded} onExpandedChange={setExpanded} />
  );
};
