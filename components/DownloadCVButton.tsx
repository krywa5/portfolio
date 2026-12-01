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

  return (
    <Button
      asChild
      variant="outline"
      size="lg"
      className="uppercase flex items-center gap-2"
    >
      <a
        href={`/assets/Krystian_Wasilewski_CV_${locale.toUpperCase()}.pdf`}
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
