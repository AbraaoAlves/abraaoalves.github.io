# Abraão Alves | Engineering Portfolio

Professional portfolio built with Next.js 16, Tailwind CSS 4, and Framer Motion. 

## 🚀 Key Features
- **Dynamic ASCII Hero:** Custom WebGL/Canvas implementation for variable typographic ASCII art.
- **Strategic Narrative:** Focused on Staff Engineer impact, mentorship (building people), and technical foundations.
- **The Lab:** MDX-powered technical blog with optimized typography and Code Hike support.
- **Dark/Light Mode:** Seamless theme switching with `next-themes`.
- **Static Export:** Fully optimized for GitHub Pages.

## 🛠 Tech Stack
- **Framework:** [Next.js 16 (App Router)](https://nextjs.org/)
- **Language:** [TypeScript 7](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/)
- **Motion:** CSS animations and [Lenis](https://lenis.darkroom.engineering/) smooth scroll
- **Content:** [MDX](https://mdxjs.com/)
- **Typography:** Geist & Geist Mono

## 💻 Development

### Prerequisites
- [Bun 1.4.5](https://bun.sh/docs/installation)

### Local Setup
1. Install dependencies:
   ```bash
   bun install
   ```

2. Run development server:
   ```bash
   bun run dev
   ```
   *Note: Using `--webpack` flag in the script for MDX plugin compatibility.*

3. Run the automated tests:
   ```bash
   bun run test
   ```

4. Build for production (Static Export):
   ```bash
   bun run build
   ```
   The build starts with an explicit TypeScript 7 type-check. Run only that
   validation with `bun run typecheck`.

## 🚢 Deployment
Deployments are handled automatically via **GitHub Actions** whenever a push is made to the `master` (or `main`) branch. The site is exported as a static site and pushed to the `gh-pages` branch.

---
Built with ☕ and strategic engineering by Abraão Alves.
