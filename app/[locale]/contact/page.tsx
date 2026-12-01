"use client";

import { FunctionComponent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import { Controller, useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Services } from "@/shared/enums/Services";
import { ContactFormValues } from "@/shared/forms/ContactFormValues";
import ReCAPTCHA from "react-google-recaptcha";
import { ToastContent } from "@/components/ui/toast";
import ErrorMessage from "@/components/ErrorMessage";
import FormSuccessMessage from "@/components/FormSuccessMessage";
import { useTranslations } from "next-intl";

type Info = {
  id: string;
  title: string;
  description: string;
  href?: string;
  icon: JSX.Element;
};

const Contact: FunctionComponent = () => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormValues>({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      service: undefined,
      message: "",
    },
  });
  const recaptcha = useRef<ReCAPTCHA>(null);
  const [isErrorToastOpen, setIsErrorToastOpen] = useState(false);
  const [isReCaptchaError, setIsReCaptchaError] = useState(false);
  const [isSuccessMessageOpen, setIsSuccessMessageOpen] = useState(false);
  const t = useTranslations("Contact");
  const tAll = useTranslations();

  const sendEmailMutation = useMutation({
    mutationFn: async (
      payload: ContactFormValues & { recaptchaToken?: string | null }
    ) => {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    },
    onSuccess: () => {
      setIsErrorToastOpen(false);
      setIsSuccessMessageOpen(true);
    },
    onError: () => {
      setIsErrorToastOpen(true);
    },
  });

  const info: Info[] = [
    {
      id: "phone",
      title: t("phone"),
      description: "(+48) 889 487 298",
      href: "tel:+48889487298",
      icon: <FaPhoneAlt aria-hidden="true" />,
    },
    {
      id: "email",
      title: t("email"),
      description: "krystian.wasilewski@o2.pl",
      href: "mailto:krystian.wasilewski@o2.pl",
      icon: <FaEnvelope aria-hidden="true" />,
    },
    {
      id: "address",
      title: t("address"),
      description: t("address-value"),
      icon: <FaMapMarkerAlt aria-hidden="true" />,
    },
  ];

  const resetForm = () => {
    reset();
    recaptcha?.current?.reset();
  };

  const onSubmit = (data: ContactFormValues) => {
    const captchaValue = recaptcha?.current?.getValue();
    if (process.env.NEXT_PUBLIC_REACT_APP_SITE_KEY && !captchaValue) {
      setIsReCaptchaError(true);
      return;
    }

    setIsReCaptchaError(false);
    sendEmailMutation.mutate({ ...data, recaptchaToken: captchaValue });
  };

  const onFormClose = () => {
    resetForm();
    setIsSuccessMessageOpen(false);
  };

  return (
    <section className="py-10 xl:py-14 overflow-hidden">
      <div className="container mx-auto">
        <div className="flex flex-col xl:flex-row gap-10">
          {/* form */}
          <div className="xl:w-[58%] order-2 xl:order-none relative rounded-2xl overflow-hidden border border-white/10">
            <form
              className="flex flex-col gap-6 p-6 sm:p-10 bg-[#232329]"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <h1 className="text-3xl xl:text-4xl font-bold text-accent">
                {t("lets-work")}
              </h1>
              <p className="text-white/70 text-sm leading-relaxed">
                {t("lets-work-desc")}
              </p>

              {/* inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  {...register("firstName", {
                    required: t("required", { field: t("firstName") }),
                  })}
                  type="text"
                  autoComplete="given-name"
                  aria-label={t("firstName")}
                  placeholder={t("firstName")}
                  error={errors?.firstName?.message}
                />
                <Input
                  {...register("lastName", {
                    required: t("required", { field: t("lastName") }),
                  })}
                  type="text"
                  autoComplete="family-name"
                  aria-label={t("lastName")}
                  placeholder={t("lastName")}
                  error={errors?.lastName?.message}
                />
                <Input
                  {...register("email", {
                    required: t("required", { field: t("email") }),
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: t("invalid-email"),
                    },
                  })}
                  type="email"
                  autoComplete="email"
                  aria-label={t("email")}
                  placeholder={t("email")}
                  error={errors?.email?.message}
                />
                <Input
                  {...register("phone")}
                  type="tel"
                  autoComplete="tel"
                  aria-label={t("phone-number")}
                  placeholder={t("phone-number")}
                  error={errors?.phone?.message}
                />
              </div>

              <Controller
                control={control}
                name="service"
                render={({ field }) => (
                  <Select
                    value={field.value ?? ""}
                    onValueChange={(value) => field.onChange(value as Services)}
                  >
                    <SelectTrigger className="w-full" aria-label={t("select-service")}>
                      <SelectValue placeholder={t("select-service")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>{t("select-service")}</SelectLabel>
                        <SelectItem value={Services.SeniorRole}>
                          {t("service-senior-role")}
                        </SelectItem>
                        <SelectItem value={Services.Architecture}>
                          {t("service-architecture")}
                        </SelectItem>
                        <SelectItem value={Services.FrontendDelivery}>
                          {t("service-frontend-delivery")}
                        </SelectItem>
                        <SelectItem value={Services.Consultation}>
                          {t("service-consultation")}
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />

              {/* textarea */}
              <Textarea
                {...register("message", {
                  required: t("required", { field: t("message") }),
                })}
                className="h-[180px]"
                aria-label={t("message")}
                placeholder={t("type-message")}
                error={errors?.message?.message}
              />

              {/* footer */}
              <div className="flex gap-5 justify-between items-center flex-wrap">
                <div className="relative">
                  {process.env.NEXT_PUBLIC_REACT_APP_SITE_KEY ? (
                    <ReCAPTCHA
                      ref={recaptcha}
                      sitekey={process.env.NEXT_PUBLIC_REACT_APP_SITE_KEY}
                      onChange={(token) => setIsReCaptchaError(!token)}
                    />
                  ) : null}
                  {isReCaptchaError && (
                    <ErrorMessage
                      message={t("required", { field: t("reCAPTCHA") })}
                    />
                  )}
                </div>
                <Button
                  type="submit"
                  size="md"
                  className="min-w-[160px]"
                  disabled={sendEmailMutation.isPending}
                >
                  {sendEmailMutation.isPending
                    ? `${t("sending")}...`
                    : t("send-message")}
                </Button>
              </div>
            </form>
            {isSuccessMessageOpen && (
              <FormSuccessMessage
                title={t("email-sent")}
                description={t("email-thanks")}
                onClose={onFormClose}
              />
            )}
          </div>

          {/* info */}
          <div className="flex-1 flex items-center xl:justify-end order-1 xl:order-none">
            <ul className="flex flex-col gap-8 w-full xl:w-auto">
              {info.map((item) => (
                <li key={item.id} className="flex items-center gap-5">
                  <div className="w-[56px] h-[56px] xl:w-[68px] xl:h-[68px] bg-[#232329] border border-white/10 text-accent rounded-xl flex items-center justify-center shrink-0">
                    <div className="text-[24px]">{item.icon}</div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white/55">{item.title}</p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="text-lg md:text-xl hover:text-accent transition-colors"
                      >
                        {item.description}
                      </a>
                    ) : (
                      <p className="text-lg md:text-xl">{item.description}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <ToastContent
        isOpen={isErrorToastOpen}
        setIsOpen={setIsErrorToastOpen}
        title={`${tAll("General.error")} :(`}
        description={t("email-error")}
        type="error"
      />
    </section>
  );
};

export default Contact;
