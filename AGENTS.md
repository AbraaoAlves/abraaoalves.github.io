# AGENTS.md — abraaoalves.github.io

Static, bilingual (`/en`, `/pt`) portfolio of Abraão Alves, built with Next.js 16 (App Router, static export), React 19, strict TypeScript 7, Tailwind CSS 4 and MDX with Code Hike, deployed to GitHub Pages. Versions and scripts live in `package.json`; when `README.md` disagrees with the code, the code wins.

## Commands

Use Bun and `bun.lock`.

- `bun install --frozen-lockfile` installs dependencies.
- `bun run dev` starts the local server.
- `bun run test` runs `tests/` with Bun's test runner. `tests/boot-splash.test.mjs` drives a local Chrome against `out/`, so run it after `build`; it skips with a warning when `out/` or Chrome is missing.
- `bun run lint` and `bun run typecheck` run one step each.
- `bun run build` runs the typecheck and builds into `out/`. After a structural change, check the routes in the build summary.

Every code change ends with `test`, `lint` and `build` passing. A visual or interaction change is also checked on `/en` and `/pt`, at a 390px viewport, in the menu, in both themes and with reduced motion.

## v1 state: contact card

The published site is only the card rendered by `src/components/footer.tsx`: `[lang]/page.tsx` and `not-found.tsx` return `null`, the `Header` is commented out in `src/app/layout.tsx`, the name on the card is the `<h1>` and `.footer` fills the viewport. About, Lab and Work are parked in `src/app/[lang]/_about`, `_lab` and `_work`, which the App Router ignores.

To bring a route back: rename its folder without the `_`, return its path to `PAGES` in `src/app/sitemap.ts`, restore the `Header` (with `pt-16` on the wrapper) and the full home (`Hero → Proof → Geo → Work → Stack → Mentorship`), and demote the footer `<h1>` to `<p>`.

## Where to find things

| Topic                                   | Read                                              |
| --------------------------------------- | ------------------------------------------------- |
| Routes, layouts, providers, metadata    | `src/app/layout.tsx`, `src/app/[lang]/layout.tsx` |
| UI copy and social links                | `src/lib/content.ts`                              |
| Locale and URL helpers                  | `src/lib/i18n.ts`                                 |
| Tokens, typography, breakpoints, motion | `src/app/globals.css`                             |
| Schema.org builders                     | `src/lib/structured-data.ts`                      |
| Article and case indexes                | `src/lib/posts.ts`, `src/lib/cases.ts`            |
| Canvas engine (hero, map, footer)       | `src/components/asciiart/`                        |
| Deploy                                  | `.github/workflows/deploy.yml`                    |
| Custom domain and legacy pages          | `public/CNAME`, `public/notasocial2014/` (kept online as-is, outside the app) |

## Rules

- **Static export.** Every route resolves at build time. The site runs without Route Handlers, Server Actions, cookies, server redirects or runtime image optimization. In server-side pages, `params` is a `Promise`.
- **i18n.** The locale comes from the first URL segment, via `useLanguage()`. All new copy goes into both `CONTENT.en` and `CONTENT.pt`, with natural PT-BR. Internal routes go through `localizeHref()`; language switching uses `swapLocale()`. External URLs, `mailto:`, `tel:` and anchors stay unprefixed.
- **MDX.** Article and case bodies exist only in English and are shared by `/en` and `/pt`, with an English canonical. The `page.tsx` next to `content.mdx` owns metadata and JSON-LD; the MDX holds only prose.
- **Content without JS.** Semantic HTML stays visible and indexable before hydration. Canvas and animations are decoration on top of that HTML.
- **Motion.** Entry animations are pure CSS. Lenis loads on demand after first paint. Loops stop outside the viewport, and everything turns off under `prefers-reduced-motion`. No animation library is installed (`framer-motion` was removed); add one only when CSS cannot do the job.
- **Styling.** Use the `:root` and `.dark` tokens in `globals.css`, the single source of tokens. Respect the 1080, 960, 720 and 680px breakpoints. New interactions ship with `:focus-visible` and a reduced-motion rule. Hero and footer use hardcoded colors that match each theme's background: change them together with the tokens.
- **Components.** Reuse `Button`, `Eyebrow` and `SectionHead` from `src/components/ui/`. Server Components are the default; add `"use client"` only where hooks or browser APIs require it. Controls have an accessible label, keyboard support and visible focus.
- **Dependencies.** Prefer CSS, Server Components and lazy loading; add a dependency only when its cost is justified.
- **Scope.** Preserve unrelated changes in the worktree and keep point fixes free of broad refactors.

## Publishing an article or case

Indexes and the sitemap do not discover routes on their own; content is published only once all four steps are done.

1. Register the item in `src/lib/posts.ts` (article) or `src/lib/cases.ts` (case). For a case, also add `caseSlug` to the matching item in `CONTENT[lang].work.items` in both languages.
2. Create `page.tsx` and `content.mdx` in `src/app/[lang]/lab/(posts)/<slug>/` or `src/app/[lang]/work/(cases)/<slug>/` (in v1, inside `_lab` or `_work`).
3. In `page.tsx`, set metadata, `en`/`pt` alternates and JSON-LD (`articleLd()` for articles).
4. Add the path to `PAGES` in `src/app/sitemap.ts`.

## Keeping this file current

Update this `AGENTS.md` in the same change that alters architecture, content flow, package manager, deploy or a UI contract. If the publishing branch, package manager or export strategy changes, update the workflow, `package.json`, the lockfile and `README.md` together.
