---
name: publish-post
description: Publish a blog post on structed.ai from a draft in the structed-content repo, or write one directly. Use when someone asks to publish an article, put a post on the blog, or move a draft to the site.
---

# Publish a blog post

Drafts live in `structed-ai/structed-content`. The site holds published posts
only, so the blog's git history is what was public, not what was considered.

## From a draft

1. Read the draft in `structed-content`, with whatever research sits beside it.
2. Create `src/content/blog/<slug>.mdx` in this repo:

```yaml
---
title: "..."
excerpt: "One or two sentences. This is what the blog index shows."
published: 2026-11-29
author: Structed
tags: []
draft: false
source: "structed-content/drafts/<file>"
seo:
  title: "10 to 65 characters, unique across the whole site"
  description: "50 to 160 characters, unique across the whole site"
  ogImage: /images/blog/<slug>.png
---
```

`source` is the point of the pipeline: a published post can be traced back to
the draft and the research that produced it.

3. `pnpm build && pnpm audit:artifact`, then open a PR and send the preview URL.
4. After merge, mark the draft published in `structed-content` so the next sweep
   does not offer it again.

## Rules

- `docs/WRITING.md` is the standard, and it applies here more than anywhere
  else: the blog is the page a stranger judges the product by.
- **No post ships without a share image.** `og:image` is a failing check.
- The eight posts inherited from the purchased Framer template are not ours and
  are not migrated. If one is asked for by name, that is a misunderstanding
  worth correcting rather than fulfilling.
- A post making a claim about the product has to be true of the product today.
  Check the feature exists before writing that it does.
