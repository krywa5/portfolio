"use client";

import { FunctionComponent } from "react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetClose,
  SheetTitle,
} from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { CiMenuFries } from "react-icons/ci";
import { navLinks } from "@/shared/navLinks";
import LocaleSwitcher from "./LocaleSwitcher";
import { useTranslations } from "next-intl";

const MobileNav: FunctionComponent = () => {
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const homePath = navLinks.find((link) => link.name === "home")?.path ?? "/";

  return (
    <Sheet>
      <SheetTrigger
        className="flex justify-center items-center"
        aria-label="Open menu"
      >
        <CiMenuFries className="text-[32px] text-accent" />
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetTitle className="sr-only">Navigation menu</SheetTitle>
        {/* logo */}
        <div className="mt-16 mb-12 text-center text-2xl">
          <SheetClose asChild>
            <Link href={homePath}>
              <span className="text-3xl font-semibold">
                WWWasilewski<span className="text-accent">.</span>
              </span>
            </Link>
          </SheetClose>
        </div>
        {/* nav */}
        <nav
          className="flex flex-col justify-center items-center gap-7"
          aria-label="Mobile navigation"
        >
          {navLinks.map((link) => {
            const isActive =
              link.path === "/"
                ? pathname === "/"
                : pathname.startsWith(link.path);

            return (
              <SheetClose asChild key={link.path}>
                <Link
                  href={link.path}
                  aria-current={isActive ? "page" : undefined}
                  className={`${
                    isActive
                      ? "text-accent border-b-2 border-accent"
                      : "text-white/90"
                  } text-xl capitalize hover:text-accent transition-all`}
                >
                  {t(link.name)}
                </Link>
              </SheetClose>
            );
          })}
          <LocaleSwitcher variant="mobile" className="mt-6" />
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
