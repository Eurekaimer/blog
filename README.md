# Eurekaimer Blog

Personal static blog built with [Astro](https://astro.build/), based on [Firefly](https://github.com/CuteLeaf/Firefly) (derived from [fuwari](https://github.com/saicaca/fuwari)), published at <https://www.eurekaimer.icu/blog/>.

## Highlights

- Minimalist monochrome Paper & Ink square design in light and dark themes, paired with Kalam (Latin/digits) and LXGW WenKai Screen (CJK).
- Left-sidebar layout (profile, site stats, calendar, and post TOC) with a 2-column fixed-width post grid on desktop and tag-indexed search (navbar dropdown + `/search/`).
- Bilingual Chinese/English posts (`content/posts/<category>_zh/` & `_en/`) and About pages registered in [`config/content-languages.toml`](config/content-languages.toml).
- Moments timeline, photo gallery, Bangumi collections, and Steam playtime snapshots with automated GitHub Actions updates.

## Development

```bash
pnpm install
pnpm dev          # Local preview at http://127.0.0.1:4321/blog/
pnpm check        # Astro / TypeScript check
pnpm astro build && pnpm exec pagefind --site dist
```

> `base` is `/blog`, so static builds must be served under `/blog/`. See [`AGENTS.md`](AGENTS.md) and [`content/posts/README.md`](content/posts/README.md) for authoring and typography conventions.

## License

Licensed under [MITNC-1.0](LICENSE) (MIT + NO CLAUDE License). Upstream theme copyright notices (`saicaca` / `CuteLeaf`) are retained.
