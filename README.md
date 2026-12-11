# Portfolio

A minimalist, scroll-paper personal portfolio built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to preview locally.

## Editing Your Content

- **Identity, Bio & Social Links:** `data/site.ts`
- **Projects:** `data/projects.ts`
- **Work Experience:** `data/experience.ts`
- **Blog Posts:** Add `.mdx` or `.md` files inside `content/blogs/` with frontmatter:

```mdx
---
title: "Your Essay Title"
date: "2026-11-01"
summary: "A concise one-line summary shown on the /blogs index."
---

Your essay content here.
```

Two optional editorial MDX components are available inside any `.mdx` post:
- `<Note title="Margin note">...</Note>`
- `<FoldRule />`

## Deployment (Custom Domain)

Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` in your hosting environment so OpenGraph metadata, canonical URLs, `sitemap.xml`, and `robots.txt` resolve to your custom domain.

- **Vercel:** Connect the repository and deploy directly (all routes and blog posts are statically generated via `generateStaticParams`).
- **Cloudflare Pages (Static Export):** Uncomment `output: "export"` in `next.config.ts` and deploy the generated `out/` directory.
