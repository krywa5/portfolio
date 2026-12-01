"use client";

import { navLinks } from "@/shared/navLinks";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { FunctionComponent } from "react";

const Nav: FunctionComponent = () => {
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const navLinksDesktop = navLinks.filter((link) => link.name !== "contact");

  return (
    <nav className="flex gap-8" aria-label="Primary navigation">
      {navLinksDesktop.map((link) => {
        const isActive =
          link.path === "/"
            ? pathname === "/"
            : pathname.startsWith(link.path);

        return (
          <Link
            href={link.path}
            key={link.path}
            aria-current={isActive ? "page" : undefined}
            className={`${
              isActive ? "text-accent border-b-2 border-accent" : "text-white/90"
            } capitalize font-medium hover:text-accent transition-all pb-0.5`}
          >
            {t(link.name)}
          </Link>
        );
      })}
    </nav>
  );
};

export default Nav;
