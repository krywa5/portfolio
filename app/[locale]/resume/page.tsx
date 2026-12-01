"use client";

import { FunctionComponent } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";
import { START_YEAR_OF_MY_CAREER } from "@/shared/constants";
import { CheckCircle2, GraduationCap, Sparkles } from "lucide-react";

type ExperienceItem = {
  id: string;
  company: string;
  position: string;
  duration: string;
  highlights: string[];
  stack: string[];
};

type EducationItem = {
  id: string;
  institution: string;
  course: string;
  duration: string;
};

type SkillCategory = {
  id: string;
  title: string;
  items: string[];
};

const ADDITIONAL_TRAININGS = [
  "Matt Pocock — Advanced React with TypeScript (2024)",
  "Matt Pocock — Professional TypeScript Training (2023)",
  "devstyle.pl — Architektura Na Froncie (2022)",
  "Academind — Next.js & React (2023)",
];

const Resume: FunctionComponent = () => {
  const t = useTranslations("Resume");
  const tAll = useTranslations();
  const years = new Date().getFullYear() - START_YEAR_OF_MY_CAREER;

  const experienceItems: ExperienceItem[] = [
    {
      id: "fabrity",
      company: "Fabrity",
      position: "Senior React Developer",
      duration: `05.2023 – ${tAll("General.present")}`,
      highlights: [
        t("exp-fabrity-1"),
        t("exp-fabrity-2"),
        t("exp-fabrity-3"),
        t("exp-fabrity-4"),
        t("exp-fabrity-5"),
      ],
      stack: [
        "React",
        "TypeScript",
        "Fluent UI",
        "Redux",
        "TanStack Query",
        "React Context",
        "SharePoint",
      ],
    },
    {
      id: "bytespack",
      company: "Bytespack",
      position: "React Developer",
      duration: "02.2021 – 04.2023",
      highlights: [
        t("exp-bytespack-1"),
        t("exp-bytespack-2"),
        t("exp-bytespack-3"),
        t("exp-bytespack-4"),
      ],
      stack: [
        "React",
        "TypeScript",
        "Redux Toolkit",
        "TanStack Query",
        "Material UI",
        "DevExtreme",
        "Storybook",
        "Jest",
        "React Testing Library",
      ],
    },
    {
      id: "lionhead",
      company: "Lion Head Studio",
      position: "Frontend Developer",
      duration: "07.2019 – 01.2021",
      highlights: [
        t("exp-lionhead-1"),
        t("exp-lionhead-2"),
        t("exp-lionhead-3"),
      ],
      stack: ["React", "Vue.js", "JavaScript", "SCSS", "WordPress"],
    },
  ];

  const educationItems: EducationItem[] = [
    {
      id: "aideas",
      institution: "AIDEAS",
      course: t("aideas-course"),
      duration: "2025",
    },
    {
      id: "coderslab",
      institution: "Coders Lab",
      course: t("coderslab-course"),
      duration: "2019",
    },
    {
      id: "pw",
      institution: t("warsaw-university-of-technology"),
      course: t("civil-engineer"),
      duration: "2013 – 2018",
    },
  ];

  const skillCategories: SkillCategory[] = [
    {
      id: "frontend",
      title: t("skill-cat-frontend"),
      items: [
        "React",
        "TypeScript",
        "JavaScript (ES6+)",
        "Next.js",
        "HTML5",
        "CSS3 / SCSS",
      ],
    },
    {
      id: "state",
      title: t("skill-cat-state"),
      items: ["TanStack Query", "Redux Toolkit", "React Context", "Axios"],
    },
    {
      id: "ui",
      title: t("skill-cat-ui"),
      items: [
        "Material UI",
        "Fluent UI",
        "Tailwind CSS",
        "Styled Components",
        "DevExtreme",
        "Storybook",
        "Bootstrap",
      ],
    },
    {
      id: "testing",
      title: t("skill-cat-testing"),
      items: ["Jest", "React Testing Library", "Cypress", "Enzyme"],
    },
    {
      id: "backend",
      title: t("skill-cat-backend"),
      items: [
        "Node.js",
        "Express",
        "MongoDB",
        "Firebase",
        "React Hook Form",
        "Formik",
        "Yup",
      ],
    },
    {
      id: "tools",
      title: t("skill-cat-tools"),
      items: [
        "Git",
        "GitHub",
        "BitBucket",
        "Azure DevOps",
        "Jira",
        "Figma",
        "Claude AI",
        "GitHub Copilot",
      ],
    },
  ];

  const aboutInfo = [
    { id: "name", fieldName: t("name"), fieldValue: "Krystian Wasilewski" },
    {
      id: "experience",
      fieldName: t("experience"),
      fieldValue: t("experience-value", { years }),
    },
    { id: "location", fieldName: t("location"), fieldValue: t("location-value") },
    {
      id: "availability",
      fieldName: t("availability"),
      fieldValue: t("availability-value"),
    },
    { id: "email", fieldName: t("email"), fieldValue: "krystian.wasilewski@o2.pl" },
    { id: "phone", fieldName: t("phone"), fieldValue: "(+48) 889 487 298" },
    {
      id: "languages",
      fieldName: t("languages"),
      fieldValue: t("languages-value"),
    },
  ];

  return (
    <section className="py-10 xl:py-14">
      <div className="container mx-auto">
        <Tabs
          defaultValue="experience"
          className="flex flex-col xl:flex-row gap-10 xl:gap-14"
        >
          <TabsList className="flex flex-col w-full xl:max-w-[300px] mx-auto xl:mx-0 gap-4 shrink-0 self-start">
            <TabsTrigger value="experience">{t("experience")}</TabsTrigger>
            <TabsTrigger value="skills">{t("skills")}</TabsTrigger>
            <TabsTrigger value="education">{t("education")}</TabsTrigger>
            <TabsTrigger value="about">{t("about-me")}</TabsTrigger>
          </TabsList>

          <div className="min-h-[65vh] w-full">
            {/* Experience */}
            <TabsContent value="experience" className="w-full mt-0">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <h1 className="text-3xl xl:text-4xl font-bold">
                    {t("my-experience")}
                  </h1>
                  <p className="max-w-2xl text-white/70 text-sm leading-relaxed">
                    {t("my-experience-desc", { years })}
                  </p>
                </div>

                <div className="flex flex-col gap-6">
                  {experienceItems.map((item) => (
                    <article
                      key={item.id}
                      className="bg-[#232329] border border-white/10 rounded-2xl p-6 xl:p-7 flex flex-col gap-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-xs uppercase tracking-wider text-accent font-medium">
                            {item.duration}
                          </span>
                          <h2 className="text-xl xl:text-2xl font-bold text-white mt-0.5">
                            {item.position}
                          </h2>
                        </div>
                        <span className="inline-flex items-center gap-2 text-sm font-medium text-white/80 bg-primary px-3.5 py-1.5 rounded-full border border-white/10 self-start sm:self-center">
                          <span className="w-2 h-2 rounded-full bg-accent" />
                          {item.company}
                        </span>
                      </div>

                      <ul className="flex flex-col gap-2.5 text-sm text-white/80 leading-relaxed">
                        {item.highlights.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <CheckCircle2
                              className="w-4 h-4 text-accent shrink-0 mt-1"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <ul className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                        {item.stack.map((tech) => (
                          <li
                            key={tech}
                            className="text-xs px-2.5 py-1 rounded-md bg-primary border border-white/10 text-accent/90"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Skills */}
            <TabsContent value="skills" className="w-full mt-0">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <h1 className="text-3xl xl:text-4xl font-bold">
                    {t("my-skills")}
                  </h1>
                  <p className="max-w-2xl text-white/70 text-sm leading-relaxed">
                    {t("my-skills-desc")}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {skillCategories.map((category) => (
                    <div
                      key={category.id}
                      className="bg-[#232329] border border-white/10 rounded-2xl p-6 flex flex-col gap-4"
                    >
                      <h2 className="text-base font-semibold text-accent">
                        {category.title}
                      </h2>
                      <ul className="flex flex-wrap gap-2">
                        {category.items.map((skill) => (
                          <li
                            key={skill}
                            className="text-sm px-3 py-1.5 rounded-lg bg-primary border border-white/10 text-white/90 hover:border-accent/50 transition-colors"
                          >
                            {skill}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Education */}
            <TabsContent value="education" className="w-full mt-0">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <h1 className="text-3xl xl:text-4xl font-bold">
                    {t("my-education")}
                  </h1>
                  <p className="max-w-2xl text-white/70 text-sm leading-relaxed">
                    {t("my-education-desc")}
                  </p>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {educationItems.map((item) => (
                    <li
                      key={item.id}
                      className="bg-[#232329] border border-white/10 rounded-2xl p-6 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-accent font-medium">
                          {item.duration}
                        </span>
                        <GraduationCap
                          className="w-5 h-5 text-white/40"
                          aria-hidden="true"
                        />
                      </div>
                      <h2 className="text-lg font-bold text-white leading-snug">
                        {item.course}
                      </h2>
                      <div className="flex items-center gap-2 mt-auto pt-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                        <span className="text-sm text-white/65">
                          {item.institution}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="bg-[#232329] border border-white/10 rounded-2xl p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-accent">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <h2 className="text-base font-semibold">
                      {t("additional-courses")}
                    </h2>
                  </div>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-white/80">
                    {ADDITIONAL_TRAININGS.map((training) => (
                      <li
                        key={training}
                        className="px-3.5 py-2.5 rounded-lg bg-primary border border-white/10"
                      >
                        {training}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TabsContent>

            {/* About */}
            <TabsContent value="about" className="w-full mt-0">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <h1 className="text-3xl xl:text-4xl font-bold">
                    {t("about-me")}
                  </h1>
                  <p className="max-w-2xl text-white/75 text-sm leading-relaxed">
                    {t("about-me-desc")}
                  </p>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aboutInfo.map((item) => (
                    <li
                      key={item.id}
                      className="bg-[#232329] border border-white/10 rounded-xl px-5 py-4 flex flex-col gap-1"
                    >
                      <span className="text-xs uppercase tracking-wider text-white/50">
                        {item.fieldName}
                      </span>
                      <span className="text-base font-medium text-white">
                        {item.fieldValue}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </section>
  );
};

export default Resume;
