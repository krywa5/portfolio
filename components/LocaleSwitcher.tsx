"use client";

import Image from "next/image";
import { FunctionComponent } from "react";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Locales, localesArray } from "@/shared/enums/Locales";

interface LocaleSwitcherProps {
  className?: string;
  variant?: "desktop" | "mobile";
}

const LocaleSwitcher: FunctionComponent<LocaleSwitcherProps> = ({
  className,
  variant = "mobile",
}) => {
  const isMobile = variant === "mobile";

  return (
    <div className={className}>
      <ul
        className={`relative flex items-center ${isMobile ? "gap-6" : "gap-3"}`}
      >
        {localesArray.map((locale) => (
          <LocaleFlagButton locale={locale} key={locale} variant={variant} />
        ))}
      </ul>
    </div>
  );
};

interface LocaleFlagButtonProps {
  locale: Locales;
  variant: "desktop" | "mobile";
}

const LocaleFlagButton: FunctionComponent<LocaleFlagButtonProps> = ({
  locale,
  variant,
}) => {
  const router = useRouter();
  const params = useParams<{ locale?: string }>();
  const pathname = usePathname();
  const currentLocale = params?.locale ?? "en";
  const isActive = currentLocale === locale;
  const isMobile = variant === "mobile";
  const sizeClassName = isMobile ? "w-[32px] h-[20px]" : "w-[22px] h-[14px]";

  const handleFlagClick = () => {
    router.replace(
      // @ts-expect-error -- pathname and params always match for the active route
      { pathname, params },
      { locale }
    );
  };

  return (
    <li>
      <button
        type="button"
        onClick={handleFlagClick}
        aria-label={`Switch language to ${locale.toUpperCase()}`}
        aria-pressed={isActive}
        className={`${sizeClassName} relative block rounded-sm overflow-hidden transition-all ring-offset-2 ring-offset-primary ${
          isActive
            ? "ring-2 ring-accent opacity-100"
            : "opacity-60 hover:opacity-100"
        }`}
      >
        <Image
          src={`/assets/${locale}-flag.jpg`}
          fill
          sizes={isMobile ? "32px" : "22px"}
          alt=""
          className="object-cover"
        />
      </button>
    </li>
  );
};

export default LocaleSwitcher;
