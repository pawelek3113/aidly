"use client";

import {
  CreateJobOfferInput,
  createJobOfferSchema,
  JobOfferFormInput,
} from "@/lib/schemas/job-offer";
import { TOAST_TYPES } from "@/lib/toast-variants";
import { showToast } from "@/lib/toasts";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { INITIAL_STATUS } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon, StarIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { BrandHeading } from "../brand/brand-heading";
import { Button } from "../ui/button";
import { AdditionalDetailsSection } from "./form/additional-details-section";
import { ApplicationSection } from "./form/application-section";
import { GeneralSection } from "./form/general-section";
import { RoleCharacteristicsSection } from "./form/role-characteristics-section";
import { SalarySection } from "./form/salary-section";
import { SkillsSection } from "./form/skills-section";
import { WorkStyleSection } from "./form/work-style-section";

export const JobCreation = () => {
  const t = useTranslations();

  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  const createJobOffer = useMutation(
    trpc.jobs.add.mutationOptions({
      onSuccess: (_id) => {
        queryClient.invalidateQueries(trpc.jobs.pathFilter());
        showToast({
          title: t("jobs.toasts.offer.create.success.title"),
          type: TOAST_TYPES.success,
        });
        router.push("/jobs");
      },
      onError: (err) => {
        showToast({
          title: t("jobs.toasts.offer.create.error.title"),
          description: t(err.message),
          type: TOAST_TYPES.error,
        });
      },
    })
  );

  const form = useForm<JobOfferFormInput, unknown, CreateJobOfferInput>({
    resolver: zodResolver(createJobOfferSchema),
    defaultValues: {
      role: "",
      company: {
        id: undefined,
        name: "",
      },
      address: {
        street: "",
        streetNumber: "",
        apartmentNumber: "",
        city: "",
        country: "",
      },
      url: "",
      notes: null,
      workMode: "remote",
      hasApplied: false,
      status: INITIAL_STATUS,
      interviewHappened: false,
      interviewCount: null,
      contract: "mandate",
      expirationDate: null,
      feedback: null,
      isFavorite: false,
      level: "junior",
      salary: { currency: { currency: "", id: undefined }, value: null },
      skills: [],
      // TODO: image
    },
    mode: "onTouched",
  });

  const { control, handleSubmit, formState } = form;

  const onSubmit = (values: CreateJobOfferInput) => {
    createJobOffer.mutate(values);
  };

  return (
    <FormProvider {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex w-full max-w-5xl flex-col gap-4"
      >
        <BrandHeading
          text={t("jobs.create.heading")}
          className="text-4xl md:text-5xl"
          variant="pageHeading"
        />
        <GeneralSection />
        <RoleCharacteristicsSection />
        <SalarySection />
        <SkillsSection />
        <WorkStyleSection />
        <ApplicationSection />
        <AdditionalDetailsSection />
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={formState.isSubmitting}
            size="lg"
            className="w-fit"
          >
            <PlusIcon weight="bold" />
            {t("jobs.create.form.labels.submit")}
          </Button>

          <Controller
            name="isFavorite"
            control={control}
            render={({ field, fieldState }) => (
              <Button
                type="button"
                size="icon-lg"
                variant="outline_fat"
                chocolate="enabled"
                onClick={() => field.onChange(!field.value)}
                disabled={fieldState.isValidating}
              >
                <StarIcon
                  weight={field.value ? "fill" : "bold"}
                  className={cn(field.value && "text-brand-secondary")}
                />
              </Button>
            )}
          />
        </div>
      </form>
    </FormProvider>
  );
};
