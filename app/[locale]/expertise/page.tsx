import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  ArrowRight,
  Blocks,
  Database,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";

type Pillar = {
  id: string;
  num: string;
  titleKey: string;
  descKey: string;
  icon: JSX.Element;
  tags: string[];
};

type CaseStudy = {
  id: string;
  companyKey: string;
  titleKey: string;
  roleKey: string;
  challengeKey: string;
  solutionKey: string;
  impactKey: string;
  stack: string[];
};

const PILLARS: Pillar[] = [
  {
    id: "architecture",
    num: "01",
    titleKey: "pillar-arch-title",
    descKey: "pillar-arch-desc",
    icon: <Blocks className="w-6 h-6 text-accent" aria-hidden="true" />,
    tags: ["React", "TypeScript", "Next.js", "Modular Architecture"],
  },
  {
    id: "state",
    num: "02",
    titleKey: "pillar-state-title",
    descKey: "pillar-state-desc",
    icon: <Database className="w-6 h-6 text-accent" aria-hidden="true" />,
    tags: ["TanStack Query", "Redux Toolkit", "React Context", "REST API"],
  },
  {
    id: "ui",
    num: "03",
    titleKey: "pillar-ui-title",
    descKey: "pillar-ui-desc",
    icon: <Layers className="w-6 h-6 text-accent" aria-hidden="true" />,
    tags: ["Fluent UI", "Material UI", "Tailwind CSS", "Storybook"],
  },
  {
    id: "quality",
    num: "04",
    titleKey: "pillar-quality-title",
    descKey: "pillar-quality-desc",
    icon: <ShieldCheck className="w-6 h-6 text-accent" aria-hidden="true" />,
    tags: ["Jest", "React Testing Library", "Cypress", "Code Review"],
  },
];

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "fabrity",
    companyKey: "case-1-company",
    titleKey: "case-1-title",
    roleKey: "case-1-role",
    challengeKey: "case-1-challenge",
    solutionKey: "case-1-solution",
    impactKey: "case-1-impact",
    stack: [
      "React",
      "TypeScript",
      "Fluent UI",
      "Redux",
      "TanStack Query",
      "React Context",
      "Microsoft SharePoint",
    ],
  },
  {
    id: "bytespack",
    companyKey: "case-2-company",
    titleKey: "case-2-title",
    roleKey: "case-2-role",
    challengeKey: "case-2-challenge",
    solutionKey: "case-2-solution",
    impactKey: "case-2-impact",
    stack: [
      "React",
      "TypeScript",
      "Redux Toolkit",
      "TanStack Query",
      "Material UI",
      "DevExtreme",
      "Storybook",
      "Jest & RTL",
    ],
  },
  {
    id: "lionhead",
    companyKey: "case-3-company",
    titleKey: "case-3-title",
    roleKey: "case-3-role",
    challengeKey: "case-3-challenge",
    solutionKey: "case-3-solution",
    impactKey: "case-3-impact",
    stack: ["React", "Vue.js", "JavaScript (ES6+)", "SCSS", "WordPress", "RWD"],
  },
];

export default function ExpertisePage() {
  const t = useTranslations("Expertise");

  return (
    <section className="py-10 xl:py-14">
      <div className="container mx-auto flex flex-col gap-16">
        {/* Hero header */}
        <div className="max-w-3xl flex flex-col gap-4">
          <span className="text-sm uppercase tracking-[3px] text-accent font-medium">
            {t("section-eyebrow")}
          </span>
          <h1 className="h2">{t("section-title")}</h1>
          <p className="text-white/75 leading-relaxed">{t("section-desc")}</p>
        </div>

        {/* Core Pillars */}
        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-bold text-white">{t("pillars-title")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="bg-[#232329] border border-white/10 hover:border-accent/40 transition-colors rounded-2xl p-6 xl:p-8 flex flex-col gap-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-extrabold text-outline text-transparent">
                    {pillar.num}
                  </span>
                  <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                    {pillar.icon}
                  </div>
                </div>
                <h3 className="text-xl xl:text-2xl font-bold text-white">
                  {t(pillar.titleKey)}
                </h3>
                <p className="text-sm text-white/75 leading-relaxed">
                  {t(pillar.descKey)}
                </p>
                <ul className="flex flex-wrap gap-2 mt-auto pt-2">
                  {pillar.tags.map((tag) => (
                    <li
                      key={tag}
                      className="text-xs px-3 py-1 rounded-full bg-primary border border-white/10 text-accent"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Commercial Case Studies */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold text-white">
              {t("case-studies-title")}
            </h2>
            <p className="text-sm text-white/60">{t("case-studies-subtitle")}</p>
          </div>

          <div className="flex flex-col gap-6">
            {CASE_STUDIES.map((cs) => (
              <article
                key={cs.id}
                className="bg-[#232329] border border-white/10 rounded-2xl p-6 xl:p-8 flex flex-col gap-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-accent">
                      {t(cs.companyKey)}
                    </span>
                    <h3 className="text-xl xl:text-2xl font-bold text-white mt-1">
                      {t(cs.titleKey)}
                    </h3>
                  </div>
                  <span className="text-xs px-3 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-accent self-start md:self-center shrink-0">
                    {t(cs.roleKey)}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm leading-relaxed">
                  <div className="flex flex-col gap-2">
                    <h4 className="text-xs uppercase tracking-wider text-white/50 font-semibold">
                      {t("challenge-label")}
                    </h4>
                    <p className="text-white/80">{t(cs.challengeKey)}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h4 className="text-xs uppercase tracking-wider text-white/50 font-semibold">
                      {t("solution-label")}
                    </h4>
                    <p className="text-white/80">{t(cs.solutionKey)}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h4 className="text-xs uppercase tracking-wider text-accent font-semibold">
                      {t("impact-label")}
                    </h4>
                    <p className="text-white/90">{t(cs.impactKey)}</p>
                  </div>
                </div>

                <ul className="flex flex-wrap gap-2 pt-2">
                  {cs.stack.map((tech) => (
                    <li
                      key={tech}
                      className="text-xs px-3 py-1 rounded-md bg-primary border border-white/10 text-white/80"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* CTA footer */}
        <div className="bg-[#232329] border border-accent/20 rounded-2xl p-6 xl:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg" className="gap-2">
              <Link href="/showroom">
                <span>{t("cta-showroom")}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">{t("cta-contact")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
