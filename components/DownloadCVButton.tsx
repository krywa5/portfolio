"use client";

import { FunctionComponent } from "react";
import { Button } from "./ui/button";
import { FiDownload } from "react-icons/fi";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Locales } from "@/shared/enums/Locales";

const DownloadCVButton: FunctionComponent = () => {
  const t = useTranslations();
  const params = useParams<{ locale: Locales }>();
  const locale = params?.locale ?? "en";

  const resumeDocId = {
    pl: "1FIFONowlGVTOP0HwvhOCvfGZ2MKLD13q",
    en: "1zIEPJC4ukdAtxWpa_xSTsffSRrqeW59g",
  }[locale];

  return (
    <Button
      asChild
      variant="outline"
      size="lg"
      className="uppercase flex items-center gap-2"
    >
      <a
        href={`https://docs.google.com/document/d/${resumeDocId}/export?format=pdf`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>{`${t("General.download")} CV`}</span>
        <FiDownload className="text-xl" aria-hidden="true" />
      </a>
    </Button>
  );
};

export default DownloadCVButton;
