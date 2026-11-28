# AGENTS.md — abraaoalves.github.io

Guia operacional para agentes de IA e pessoas que mantêm este portfólio. Leia este arquivo antes de alterar arquitetura, conteúdo, rotas ou tooling.

## Objetivo do produto

O site apresenta Abraão Alves como Staff Engineer, arquiteto de software e mentor. A narrativa combina impacto técnico, liderança, cases verificáveis e conteúdo autoral, em inglês e português.

O projeto é um site estático publicado no GitHub Pages. Preserve como prioridades:

- carregamento rápido e funcionamento sem backend;
- conteúdo acessível e indexável antes da hidratação;
- paridade de navegação entre `/en` e `/pt`;
- respeito a tema do sistema e `prefers-reduced-motion`;
- provas concretas de impacto em vez de afirmações genéricas.

## Fontes de verdade

- `package.json` e `bun.lock`: versões, scripts e dependências.
- `src/app/`: rotas, layouts, metadata e composição das páginas.
- `src/lib/content.ts`: conteúdo bilíngue da interface e links sociais.
- `src/lib/i18n.ts`: contrato de locale e helpers de URL.
- `src/app/globals.css`: tokens, tipografia e implementação visual atual.
- `README.md`: onboarding resumido; confira o código quando houver divergência.

Não dependa de documentos de planejamento externos ao repositório: o código e os arquivos listados acima descrevem o estado mantido da aplicação.

## Stack e execução

- Bun `1.4.2` como package manager e runtime dos scripts.
- Next.js `16.2.6`, App Router e React `19.2.4`.
- TypeScript 7 estrito, com alias `@/*` apontando para `src/*`. O compilador
  nativo fica no alias `@typescript/native`; `@typescript/typescript6` permanece
  sob o nome `typescript` apenas para fornecer a API usada por Next.js e ESLint.
- Tailwind CSS 4, plugin Typography e uma camada extensa de CSS próprio.
- MDX 3 + Remark GFM + Code Hike para artigos e blocos de código.
- `next-themes` para tema; Lenis carregado sob demanda para smooth scroll.
- Export estático (`output: "export"`) com imagens não otimizadas pelo servidor.

Comandos canônicos:

```bash
bun install --frozen-lockfile
bun run dev
bun run test
bun run typecheck
bun run lint
bun run build
```

Os scripts de Next usam `--webpack` por compatibilidade com o pipeline MDX/Code Hike. O build gera `out/`. Não versione `node_modules/`, `.next/` ou `out/`.

`bun run typecheck` resolve o binário `tsc` do TypeScript 7. O script de build o
executa antes do build do Next.js; não remova essa etapa enquanto o Next.js usar
a API de compatibilidade do TypeScript 6 internamente.

A suíte automatizada usa o test runner nativo do Bun. Os testes de i18n em
`tests/i18n.test.mjs` cobrem a detecção inicial do idioma e garantem que o
redirect da raiz continue montado no layout global. Para qualquer alteração de
código, o mínimo é executar testes, lint e build. Em mudanças visuais ou de
interação, valide também `/en`, `/pt`, viewport mobile, menu, tema e reduced
motion.

## Mapa da aplicação

### Layout global e providers

`src/app/layout.tsx` carrega as fontes Hanken Grotesk, Space Grotesk e JetBrains Mono e envolve toda a aplicação nesta ordem:

`ThemeProvider → LanguageProvider → LenisProvider → conteúdo/Footer`.

O mesmo layout injeta `BootSplash` e ativa as animações progressivas com a classe `js-anim`. Não introduza lógica que esconda conteúdo de crawlers ou de usuários sem JavaScript.

### Rotas

**Estado v1 (cartão de contato):** o site publicado é só o cartão renderizado pelo `Footer`. O `Header` está comentado em `src/app/layout.tsx`, `[lang]/page.tsx` e `not-found.tsx` retornam `null`, o nome no cartão é o `<h1>` da página e o `.footer` ocupa a viewport (`flex: 1`). As rotas About, Lab e Work estão guardadas nas pastas privadas `src/app/[lang]/_about`, `_lab` e `_work`, que o App Router ignora, e saíram do sitemap. Para reativá-las, renomeie cada pasta sem o `_`, devolva os caminhos ao `PAGES` do sitemap e restaure o `Header` (com `pt-16` no wrapper) e a home completa, rebaixando o `<h1>` do footer para `<p>`.

- `/`: página sem conteúdo, com redirect client-side para `/en` ou `/pt`. A escolha usa `localStorage` e depois `navigator.language`; há fallback em `<noscript>`.
- `/[lang]`: home localizada. Na v1 mostra só o cartão. Ordem da home completa: `Hero → Proof → Geo → Work → Stack → Mentorship`.
- `/[lang]/about`: página de trajetória pessoal, renderizada por `Roots` (desativada na v1).
- `/[lang]/lab`: índice dos artigos técnicos (desativado na v1).
- `/[lang]/lab/<slug>`: artigo MDX (desativado na v1).
- `/[lang]/work/<slug>`: case study MDX (desativado na v1).
- `/asciiart`: playground técnico não localizado do motor ASCII; não faz parte da navegação principal.
- `/sitemap.xml`, `/robots.txt` e `/opengraph-image`: assets SEO gerados pelo App Router.

`[lang]/layout.tsx` limita a geração estática a `en` e `pt` via `generateStaticParams`. Em Next 16, os `params` usados neste projeto são `Promise`; mantenha esse contrato nas novas páginas server-side.

### Conteúdo e i18n

A interface usa `CONTENT.en` e `CONTENT.pt` em `src/lib/content.ts`. Componentes client leem o locale com `useLanguage()`, que o deriva do primeiro segmento da URL. O idioma não deve virar apenas estado local: a URL localizada é necessária para navegação, compartilhamento e SEO.

Regras:

- toda copy nova da interface deve ser adicionada aos dois locales;
- use `localizeHref()` para rotas internas construídas em componentes ou dados;
- use `swapLocale()` ao preservar o subcaminho durante troca de idioma;
- não prefixe URLs externas, `mailto:`, `tel:` ou âncoras locais;
- mantenha textos em PT-BR naturais, não traduções literais do inglês.

Os arquivos MDX atuais têm uma única versão em inglês, compartilhada pelas rotas `/en` e `/pt`. Seus wrappers SEO usam canonical em inglês e alternates para os dois locales. Não prometa tradução do corpo do artigo sem criar um modelo explícito para conteúdo localizado.

### Home e componentes principais

- `src/components/header.tsx`: header fixo, seletor `PT | EN` e menu full-screen único para todos os breakpoints. Escape, mudança de rota, scroll lock e retorno de foco fazem parte do contrato de acessibilidade.
- `src/components/footer.tsx`: CTA de contato, navegação repetida, links sociais e dois `mailto:` por intenção.
- `src/components/theme-toggle.tsx`: switch no rodapé, com sol/lua deslizantes junto da transição circular de cor da página. Sem escolha salva, o tema inicial segue o sistema; o controle alterna entre claro e escuro.
- `src/components/sections/`: seções da home e `Roots`; o barrel `index.ts` expõe apenas componentes em uso.
- `src/components/ui/`: primitivas pequenas (`Button`, `Eyebrow`, `SectionHead`). Reutilize-as antes de criar variantes isoladas.
- `src/components/reveal.tsx` e `src/app/template.tsx`: animações progressivas em CSS. O conteúdo permanece visível sem JS.
- `src/components/boot-splash.tsx`: splash inline de cold load, independente do CSS global.

### Canvas e demos

`src/components/asciiart/` contém o motor Canvas usado pelo hero, mapa e footer. `PointFieldDemo` é a demonstração interativa de 100 mil pontos dentro do case SmartScout.

Cuidados:

- Canvas é decorativo quando a informação já existe semanticamente no HTML.
- Hero e footer usam cores hardcoded para casar exatamente com os tokens de fundo dos temas; altere ambos juntos se os tokens mudarem.
- animações e loops devem parar fora da viewport quando aplicável e ser desativados em reduced motion;
- não mova computação pesada para o caminho crítico da primeira renderização.

### Estilos

`src/app/globals.css` é a implementação visual principal: tokens light/dark, tipografia, layouts, menu, seções, artigos, footer, breakpoints e motion. Tailwind é usado principalmente para utilitários locais e para a tipografia MDX.

Antes de adicionar CSS:

- reutilize tokens existentes em `:root` e `.dark`;
- preserve os breakpoints relevantes de 1080px, 960px, 720px e 680px;
- teste larguras próximas de 390px para evitar overflow;
- inclua estados `:focus-visible` e regras de reduced motion em novas interações;
- evite criar uma segunda fonte de tokens dentro de componentes.

## Publicação de conteúdo

### Novo artigo do Lab

1. Adicione o item em `src/lib/posts.ts`.
2. Crie `src/app/[lang]/lab/(posts)/<slug>/page.tsx`.
3. Crie `content.mdx` ao lado da página.
4. Registre o caminho manualmente em `PAGES`, dentro de `src/app/sitemap.ts`.
5. Configure metadata, alternates e `articleLd()` no `page.tsx`.

O `page.tsx` server-side é dono de metadata e JSON-LD; `content.mdx` contém a prosa. Não exporte metadata pelo MDX: o pipeline do Code Hike transforma esse módulo de modo incompatível com essa responsabilidade.

### Novo case study

1. Adicione o item em `src/lib/cases.ts`.
2. Crie `src/app/[lang]/work/(cases)/<slug>/page.tsx` e `content.mdx`.
3. Adicione `caseSlug` ao item correspondente de `CONTENT[lang].work.items` nos dois idiomas.
4. Registre a rota em `src/app/sitemap.ts`.
5. Configure metadata, alternates e JSON-LD no wrapper server-side.

O índice de posts/cases e o sitemap não fazem descoberta automática. Criar apenas a pasta de rota deixa listagem, links ou SEO incompletos.

### MDX e código

`next.config.mjs` aplica Remark GFM e Code Hike. `src/mdx-components.tsx` mapeia blocos cercados para `src/components/code.tsx`, que faz syntax highlighting durante o build. Componentes interativos podem ser importados no MDX, mas devem respeitar a fronteira client/server.

## SEO e export estático

- `src/app/[lang]/layout.tsx` define metadata localizada da home e injeta JSON-LD de `Person`.
- Cada artigo/case define metadata e JSON-LD no próprio `page.tsx`.
- `src/app/sitemap.ts` mantém rotas e hreflang manualmente.
- `src/lib/structured-data.ts` centraliza os builders de schema.org.

Como o alvo é GitHub Pages, não adicione Route Handlers, Server Actions, cookies, redirects de servidor ou otimização de imagem que exijam runtime. Toda rota nova precisa ser resolvível no build estático.

## Performance e acessibilidade

- Lenis é importado dinamicamente após o primeiro paint e não roda com reduced motion.
- A entrada de rota é CSS puro. `framer-motion` continua listado no manifest, mas não possui import em `src/`; não o reintroduza no bundle crítico por acidente.
- Preserve HTML semântico por trás de efeitos Canvas e animações.
- Controles devem manter label acessível, navegação por teclado, foco visível e hidratação estável.
- Prefira CSS, Server Components e lazy loading; adicione dependências somente quando o custo estiver justificado.

## Deploy

`.github/workflows/deploy.yml` publica no GitHub Pages em pushes para `master` e por execução manual. O job usa Bun, executa `bun ci`, roda `bun run build` e envia `out/` como artefato.

Se a branch de publicação, o package manager ou a estratégia de export mudar, atualize juntos o workflow, `package.json`, lockfile, README e este documento.

## Divergências conhecidas na documentação/código

- O README ainda cita Framer Motion como solução de animação e Geist como tipografia; o código atual usa animação de rota em CSS e Hanken/Space Grotesk/JetBrains Mono.
- `framer-motion` permanece como dependência sem uso.
- `hero.availability` e os estilos `.hero-status` existem, mas o `Hero` atual não renderiza esse status.

Não corrija essas divergências incidentalmente em uma tarefa sem relação. Se a tarefa for de documentação, dependências ou conteúdo, alinhe a fonte de verdade apropriada e remova a divergência de forma explícita.

## Regras de trabalho

- Preserve alterações não relacionadas já presentes no worktree.
- Use Bun e `bun.lock`; não recrie `package-lock.json`.
- Evite refactors amplos durante correções pontuais.
- Mantenha a fronteira de Server e Client Components explícita; adicione `"use client"` apenas onde hooks ou APIs do browser exigirem.
- Após mudanças estruturais, confira todas as rotas geradas no resumo de `bun run build`.
- Atualize este `AGENTS.md` quando mudar arquitetura, fluxo de conteúdo, package manager, deploy ou contratos importantes de UI.
