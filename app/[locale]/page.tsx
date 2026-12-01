import DownloadCVButton from "@/components/DownloadCVButton";
import Photo from "@/components/Photo";
import Socials from "@/components/Socials";
import Stats from "@/components/Stats";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { START_YEAR_OF_MY_CAREER } from "@/shared/constants";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

export default function Home() {
  const t = useTranslations("HomePage");
  const years = new Date().getFullYear() - START_YEAR_OF_MY_CAREER;

  return (
    <section className="h-full">
      <div className="container mx-auto h-full">
        <div className="flex flex-col xl:flex-row items-center justify-between pt-6 pb-12 xl:pt-10 xl:pb-16 gap-8">
          {/* text */}
          <div className="text-center xl:text-left order-2 xl:order-none max-w-[600px]">
            <span className="inline-block text-sm xl:text-base uppercase tracking-[3px] text-accent mb-3 font-medium">
              {t("my-position")}
            </span>
            <h1 className="h1 mb-6">
              {t.rich("hello-im", {
                me: (chunks) => (
                  <>
                    <br /> <span className="text-accent">{chunks}</span>
                  </>
                ),
                myName: "Krystian Wasilewski",
              })}
            </h1>
            <p className="max-w-[540px] mx-auto xl:mx-0 mb-8 text-white/80 leading-relaxed">
              {t("short-bio", { years })}
            </p>
            {/* CTAs and socials */}
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center xl:justify-start gap-4 mb-8">
              <Button asChild size="lg" className="gap-2">
                <Link href="/showroom">
                  <span>{t("explore-showroom")}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Button>
              <DownloadCVButton />
            </div>
            <div className="flex justify-center xl:justify-start">
              <Socials
                containerClassName="flex gap-5"
                iconsClassName="w-10 h-10 border border-accent/60 rounded-full flex justify-center items-center text-accent text-base hover:bg-accent hover:text-primary transition-all duration-300"
              />
            </div>
          </div>
          {/* photo */}
          <div className="order-1 xl:order-none">
            <Photo />
          </div>
        </div>
      </div>
      <Stats />
    </section>
  );
}
