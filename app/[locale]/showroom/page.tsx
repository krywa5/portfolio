"use client";

import { FunctionComponent, useState } from "react";
import { useTranslations } from "next-intl";
import { Database, Pizza, Sparkles, Zap } from "lucide-react";
import TreeAnalyticsDemo from "@/components/showroom/TreeAnalyticsDemo";
import MotionLabDemo from "@/components/showroom/MotionLabDemo";
import OptimisticQueueDemo from "@/components/showroom/OptimisticQueueDemo";
import PizzaGalleryDemo from "@/components/showroom/PizzaGalleryDemo";

type DemoKey = "tree" | "motion" | "optimistic" | "gallery";

const DEMO_TABS: {
  key: DemoKey;
  labelKey: string;
  icon: JSX.Element;
  tags: string[];
}[] = [
  {
    key: "tree",
    labelKey: "tab-tree",
    icon: <Database className="w-4 h-4" aria-hidden="true" />,
    tags: ["TanStack Query", "PokeAPI", "Virtualized Tree", "SVG Radar Chart"],
  },
  {
    key: "motion",
    labelKey: "tab-motion",
    icon: <Sparkles className="w-4 h-4" aria-hidden="true" />,
    tags: ["HTML5 Canvas", "Framer Motion Springs", "Custom Cursor", "3D Tilt"],
  },
  {
    key: "optimistic",
    labelKey: "tab-optimistic",
    icon: <Zap className="w-4 h-4" aria-hidden="true" />,
    tags: ["Optimistic UI", "Auto-Rollback", "Undo/Redo", "AbortController"],
  },
  {
    key: "gallery",
    labelKey: "tab-gallery",
    icon: <Pizza className="w-4 h-4" aria-hidden="true" />,
    tags: ["CSS 3D Transforms", "Spring Physics", "rAF Engine", "Depth-of-Field FX"],
  },
];

const ShowroomPage: FunctionComponent = () => {
  const t = useTranslations("Showroom");
  const [activeDemo, setActiveDemo] = useState<DemoKey>("tree");

  return (
    <section className="py-10 xl:py-14">
      <div className="container mx-auto flex flex-col gap-8">
        {/* Intro */}
        <div className="max-w-3xl flex flex-col gap-3">
          <span className="text-sm uppercase tracking-[3px] text-accent font-medium">
            {t("eyebrow")}
          </span>
          <h1 className="h2">{t("title")}</h1>
          <p className="text-white/75 text-sm sm:text-base leading-relaxed">
            {t("subtitle")}
          </p>
        </div>

        {/* Demo Switcher Cards */}
        <div
          role="tablist"
          aria-label="Showroom interactive demos"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {DEMO_TABS.map((tab) => {
            const isActive = activeDemo === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveDemo(tab.key)}
                className={`text-left rounded-2xl p-4 sm:p-5 border transition-all flex flex-col gap-3 ${
                  isActive
                    ? "bg-accent/10 border-accent shadow-[0_0_24px_rgba(0,255,153,0.12)]"
                    : "bg-[#232329] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isActive
                        ? "bg-accent text-primary"
                        : "bg-primary text-accent"
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span
                    className={`text-sm sm:text-base font-bold ${
                      isActive ? "text-accent" : "text-white"
                    }`}
                  >
                    {t(tab.labelKey)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tab.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-primary/90 border border-white/10 text-white/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Demo Stage */}
        <div role="tabpanel">
          {activeDemo === "tree" && <TreeAnalyticsDemo />}
          {activeDemo === "motion" && <MotionLabDemo />}
          {activeDemo === "optimistic" && <OptimisticQueueDemo />}
          {activeDemo === "gallery" && <PizzaGalleryDemo />}
        </div>
      </div>
    </section>
  );
};

export default ShowroomPage;
