# Personal Portfolio

A modern, hybrid web application built with **Next.js (App Router)**, combining static site generation (SSG) for MDX blog articles, server-side rendering (SSR) with full internationalization (`next-intl`), and rich client-side interactive modules (CSR). Deployed on **Vercel** with automated CI/CD pipelines via **GitHub Actions**.

🔗 **Live Demo:** [https://wwwasilewski.vercel.app/](https://wwwasilewski.vercel.app/)

---

## ✨ Key Features & Architecture

- **Hybrid Rendering Strategy:**
  - **SSG (Static Site Generation):** Fast, SEO-friendly blog posts authored in Markdown/MDX (`gray-matter`, `react-markdown`, `remark-gfm`).
  - **SSR (Server-Side Rendering) & i18n:** Multi-language support powered by `next-intl` with localized routing.
  - **CSR (Client-Side Rendering):** Smooth UI transitions, interactive HTML5 Canvas modules, and asynchronous data synchronization via `TanStack Query`.
- **UI & Motion Design:** Responsive, accessible interface built with **Tailwind CSS**, **Radix UI** primitives, **Framer Motion (`motion`)**, and **Swiper**.
- **Contact & Security:** Form validation handled by `react-hook-form`, protected with **Google reCAPTCHA**, and delivered via **Nodemailer**.
- **Developer Experience:** Custom CLI scaffolding script (`npm run new-post`) for generating new blog post templates automatically.

---

## 🛠️ Tech Stack

| Category                 | Technologies                                                                   |
| :----------------------- | :----------------------------------------------------------------------------- |
| **Core**                 | Next.js 14 (App Router), React 18, TypeScript                                  |
| **Styling & UI**         | Tailwind CSS, Radix UI, Lucide Icons, React Icons, Class Variance Authority    |
| **Animations & Media**   | Framer Motion (`motion`), HTML5 Canvas, Swiper, React CountUp                  |
| **Data & Content**       | TanStack Query, MDX / Markdown (`gray-matter`, `react-markdown`, `remark-gfm`) |
| **Internationalization** | `next-intl`                                                                    |
| **Forms & Backend**      | React Hook Form, Nodemailer, Google reCAPTCHA                                  |
| **DevOps & Tooling**     | Vercel, GitHub Actions (CI/CD), ESLint, PostCSS                                |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ or v20+ recommended)
- **npm** / yarn / pnpm

### Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/portfolio.git](https://github.com/your-username/portfolio.git)
   cd portfolio
   ```
