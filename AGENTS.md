# Repo notes

Astro blog deployed to GitHub Pages. See `README.md` for the full tour.

## Environment

Node comes from **pixi**, not from a global install — bare `node`/`npm` will not
resolve. Prefix commands with `pixi run`:

```
pixi run dev
pixi run build
```

Both `pixi.lock` and `package-lock.json` are committed and serve different layers
(runtime vs. libraries). Keep both in sync with their manifests; CI runs
`setup-pixi` with `frozen: true` and will fail on drift.

npm gates install scripts. New dependencies that need one must be approved with
`pixi run npm approve-scripts <pkg>`, which pins the approval into
`package.json` → `allowScripts` so CI inherits it.

## Conventions

- Posts live in `src/content/blog/`; frontmatter is schema-checked in
  `src/content.config.ts`.
- A post's filename is its URL slug **and** its giscus comment-thread key.
  Renaming a published post orphans its comments.
- Interactive figures are React islands in `.mdx`, hydrated with `client:visible`.
  `src/components/LRScheduleChart.tsx` is the reference to copy.
- Chart colors are CSS custom properties in `src/styles/viz.css`, assigned by slot
  (`--series-1`, `--series-2`, …). Never hardcode hex in a chart component — it
  breaks dark mode. Take the next slot rather than inventing a hue.
- Every value in a figure must be reachable without hovering (legend, direct
  label, or the table view). Tooltips enhance; they never gate.

## Documentation

Full documentation: https://docs.astro.build

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
