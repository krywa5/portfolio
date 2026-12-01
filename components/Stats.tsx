"use client";

import { START_YEAR_OF_MY_CAREER } from "@/shared/constants";
import { useTranslations } from "next-intl";
import { FunctionComponent } from "react";
import CountUp from "react-countup";

type Stat = {
  id: string;
  num: number;
  text: string;
  suffix?: string;
};

const Stats: FunctionComponent = () => {
  const t = useTranslations("Stats");

  const stats: Stat[] = [
    {
      id: "years",
      num: new Date().getFullYear() - START_YEAR_OF_MY_CAREER,
      suffix: "+",
      text: t("years-of-experience"),
    },
    {
      id: "domains",
      num: 3,
      text: t("enterprise-domains"),
    },
    {
      id: "tools",
      num: 18,
      suffix: "+",
      text: t("ecosystem-tools"),
    },
    {
      id: "100-satisfaction",
      num: 100,
      suffix: "%",
      text: t("100-satisfaction"),
    },
  ];

  return (
    <section className="pt-4 pb-12 xl:pt-0 xl:pb-8">
      <div className="container mx-auto">
        <div className="flex flex-wrap lg:flex-nowrap gap-4">
          {stats.map((item) => (
            <div
              className="flex-auto min-w-full sm:min-w-[240px] lg:min-w-0 flex gap-3 items-center justify-center sm:justify-start bg-[#232329]/60 border border-white/5 rounded-xl px-4 py-4"
              key={item.id}
            >
              <CountUp
                end={item.num}
                suffix={item.suffix}
                duration={1.6}
                delay={0.1}
                className="text-3xl xl:text-4xl font-extrabold text-accent shrink-0"
              />
              <span className="min-w-0 leading-snug text-xs xl:text-sm text-white/80">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
