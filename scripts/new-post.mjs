#!/usr/bin/env node
import fs from "fs";
import path from "path";
import readline from "readline";

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function ask(rl, question, fallback = "") {
  return new Promise((resolve) => {
    const suffix = fallback ? ` [${fallback}]` : "";
    rl.question(`${question}${suffix}: `, (answer) => {
      resolve(answer.trim() || fallback);
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  let title = "";
  let locale = "";
  let description = "";
  let tagsRaw = "";

  for (const arg of args) {
    if (arg.startsWith("--locale=")) locale = arg.split("=")[1];
    else if (arg.startsWith("--tags=")) tagsRaw = arg.split("=")[1];
    else if (arg.startsWith("--desc=")) description = arg.split("=")[1];
    else if (!title) title = arg;
  }

  if (!title) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    title = await ask(rl, "Tytuł artykułu / Article title");
    locale = await ask(rl, "Język / Locale (pl/en)", "pl");
    description = await ask(
      rl,
      "Krótki opis / Short description",
      "Krótki opis artykułu..."
    );
    tagsRaw = await ask(rl, "Tagi (po przecinku) / Tags", "React, TypeScript");
    rl.close();
  }

  if (!title) {
    console.error("Błąd: tytuł artykułu jest wymagany.");
    process.exit(1);
  }

  const safeLocale = locale === "en" ? "en" : "pl";
  const slug = slugify(title);
  const date = new Date().toISOString().slice(0, 10);
  const tags = (tagsRaw || "React, TypeScript")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const dir = path.join(process.cwd(), "content", "blog", safeLocale);
  fs.mkdirSync(dir, { recursive: true });

  const filePath = path.join(dir, `${slug}.mdx`);
  if (fs.existsSync(filePath)) {
    console.error(`Plik już istnieje: ${filePath}`);
    process.exit(1);
  }

  const template = `---
title: "${title.replace(/"/g, '\\"')}"
description: "${(description || "Krótki opis artykułu...").replace(/"/g, '\\"')}"
date: "${date}"
tags: [${tags.map((t) => `"${t}"`).join(", ")}]
featured: false
---

## Wprowadzenie

Opisz problem, kontekst i dlaczego temat ma znaczenie w produkcyjnych aplikacjach React.

## Rozwiązanie w praktyce

\`\`\`tsx
export function Example() {
  return <div>Hello from MDX</div>;
}
\`\`\`

## Podsumowanie

- Najważniejszy wniosek 1
- Najważniejszy wniosek 2
`;

  fs.writeFileSync(filePath, template, "utf8");
  console.log(`\nUtworzono nowy wpis: ${filePath}\n`);
}

main();
