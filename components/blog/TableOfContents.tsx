"use client";

import { FunctionComponent, useEffect, useState } from "react";
import type { BlogHeading } from "@/libs/blog";

interface TableOfContentsProps {
  headings: BlogHeading[];
  title: string;
}

const TableOfContents: FunctionComponent<TableOfContentsProps> = ({
  headings,
  title,
}) => {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <aside
      aria-label={title}
      className="hidden xl:block sticky top-28 self-start bg-[#232329] border border-white/10 rounded-2xl p-5"
    >
      <h2 className="text-xs uppercase tracking-wider text-white/50 font-semibold mb-3">
        {title}
      </h2>
      <ul className="flex flex-col gap-2 text-xs">
        {headings.map((heading) => {
          const isActive = activeId === heading.id;
          return (
            <li
              key={heading.id}
              className={heading.level === 3 ? "pl-3" : undefined}
            >
              <a
                href={`#${heading.id}`}
                className={`block leading-snug transition-colors ${
                  isActive
                    ? "text-accent font-semibold"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
};

export default TableOfContents;
