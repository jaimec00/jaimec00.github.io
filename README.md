# jaimec00.github.io

Personal blog. Astro + MDX, published to GitHub Pages at
<https://jaimec00.github.io>.

## Running it

The toolchain is managed by [pixi](https://pixi.sh) — `pixi.lock` pins the Node
version, so a fresh clone builds on the same runtime as CI. There's nothing to
install globally.

```sh
pixi run install    # npm install, inside the pixi env
pixi run dev        # dev server at localhost:4321
pixi run build      # static build into dist/
pixi run preview    # serve dist/ locally, exactly as deployed
```

Two lockfiles, both committed, doing different jobs: **`pixi.lock` pins the Node
runtime**, **`package-lock.json` pins the npm libraries**.

## Writing a post

Add a `.md` or `.mdx` file under `src/content/blog/`. Frontmatter is schema-checked
at build time in `src/content.config.ts` — a typo in a field name fails the build
rather than silently rendering wrong.

```yaml
---
title: 'Post title'
description: 'One or two sentences. Used in the post list and in link previews.'
pubDate: 'Aug 01 2026'
---
```

`heroImage` is optional. The filename becomes the URL slug, and **the slug is the
comment thread's identity** — renaming it after publishing orphans that post's
comments.

### Interactive figures

Use `.mdx` and import a component:

```jsx
import LRScheduleChart from '../../components/LRScheduleChart.tsx';

<LRScheduleChart client:visible />;
```

Astro ships zero JavaScript unless a component carries a `client:*` directive.
`client:visible` waits until the figure scrolls into view, so a reader who never
reaches it never downloads it.

`src/components/LRScheduleChart.tsx` is the reference implementation — copy it and
change the math. Series colors come from CSS custom properties in
`src/styles/viz.css`, never hardcoded hex, so figures follow light/dark on their
own.

## Comments

Comments are GitHub Discussions via [giscus](https://giscus.app), rendered by
`src/components/Comments.astro` and attached to every post. Threads land in this
repo's **Announcements** category, where only maintainers can open a discussion —
that prevents anyone pre-creating a thread that would capture a future post's
comments.

Moderation is ordinary GitHub: lock, delete, or hide a reply from the Discussions
tab.

## Deploying

Push to `main`. `.github/workflows/deploy.yml` builds and publishes to Pages.
There's no server and nothing to provision.

### Custom domain

Add the domain under Settings → Pages, point a DNS `CNAME` at
`jaimec00.github.io`, then update `site` in `astro.config.mjs` so canonical URLs
and the RSS feed use the new host.
