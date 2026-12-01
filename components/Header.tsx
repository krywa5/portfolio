import { FunctionComponent } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "./ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";
import LocaleSwitcher from "./LocaleSwitcher";
import { useTranslations } from "next-intl";
import { navLinks } from "@/shared/navLinks";

const Header: FunctionComponent = () => {
  const t = useTranslations("Nav");
  const homePath = navLinks.find((link) => link.name === "home")?.path ?? "/";
  const contactPath =
    navLinks.find((link) => link.name === "contact")?.path ?? "/contact";

  return (
    <header className="py-6 xl:py-10 text-white sticky bg-primary/95 backdrop-blur-sm border-b border-white/5 top-0 left-0 right-0 z-30">
      <div className="container mx-auto flex justify-between items-center">
        {/* logo */}
        <div className="flex items-center gap-4">
          <Link href={homePath} aria-label="WWWasilewski — Home">
            <span className="text-3xl xl:text-4xl font-semibold tracking-tight">
              WWWasilewski<span className="text-accent">.</span>
            </span>
          </Link>
          <LocaleSwitcher className="hidden xl:block" variant="desktop" />
        </div>

        {/* desktop nav */}
        <div className="hidden xl:flex items-center gap-8">
          <Nav />
          <Button asChild>
            <Link href={contactPath}>{t("contact")}</Link>
          </Button>
        </div>

        {/* mobile nav */}
        <div className="xl:hidden">
          <MobileNav />
        </div>
      </div>
    </header>
  );
};

export default Header;
