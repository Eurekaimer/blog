# Project memory

## User requirements

- Correct Chinese/English prose spacing and unambiguous spelling/casing in context. Ask about uncertain terms instead of guessing. Preserve proper names, opinions, code, math, URLs, file paths, identifiers, and image links. Presentation-only edits must not change publication or modification dates.
- Only the second item of the opening frustrating-moments callout in `content/posts/summary/2025-year-in-review.md` is obscured. Its English translation is UTF-8 Base64 inside a default-collapsed `[!note]-`. Per the revised request, do not display an encoding label, explanatory text, or code language. No decoding UI. Do not store the original or translated plaintext here. This is reversible obfuscation, not confidentiality or history removal.
- Other opinions, classmates, schools, departments, and majors remain visible. In particular, do not obscure passages in the Linux anniversary or second-year spring summary. Article test passwords were removed; optional encryption support remains.
- Retain pnpm 9.14.4 and the locked dependency graph. No incidental upgrades.
- Root README is formal English. New commits need English `type(scope): summary` subjects, substantive English bodies, and one concern per commit.
- The user approved the archive design and explicitly authorized commit and push after verification, superseding the earlier visual-review push gate. Preserve a local preview for inspection. Obtain authorization again for unrelated future pushes.
- The approved authoring layout is root `content/posts/`, `content/moments/`, and `content/spec/`; editable configuration is now root `config/`. Preserve collection-relative paths and public routes. Gallery images remain in `public/gallery/` and metadata in `config/galleryConfig.ts`; do not create a separate photo-wall data copy without approval.
- Keep agent documentation in the visible root `agents/` directory, not a dot-prefixed directory, and track it together with `AGENTS.md`.
- Global Markdown `==text==` highlights use the syntax-aware `remarkHighlight` plugin and bright-yellow `mark` styling in both themes. Preserve escaped delimiters, code, math, links, and authored wording. Keep authored cover-library assets even when not yet referenced.
- The navbar player loops the local recording of 「誰にもなれない私だから」 by 理名. Keep the MP3, cover, and Japanese–Chinese LRC in `public/assets/music/` and set the track in `config/musicConfig.ts`. Both languages share each cue, timed to the supplied Budokan recording (BV12Y4h6NEok), not the studio release. Meting remains available as an optional template mode.
- Site Latin text and digits use Kalam (Google Fonts CSS, weights 400/700) ahead of LXGW WenKai Screen (`lxgw-wenkai-screen-webfont` via jsDelivr) for CJK, per explicit user approval on 2026-11-27. Code and KaTeX keep their own families, so `FontManager` must not emit descendant `!important` font rules. Do not reselect the site font without asking.

## Architecture and verification

- `src/content.config.ts` defines Astro collections and root-content loaders. `scripts/new-post.js` and `_frontmatter.json` use `content/posts/`.
- `src/pages/posts/[...slug].astro` renders articles; `src/utils/content-utils.ts` supplies collection data. Nested relative cover images must resolve from root content in article pages, cards, and sharing metadata, not only from `src/`. Inline Markdown images use Astro's asset handling.
- Cover and inline pictures are served from the public content-addressed gallery `Eurekaimer/TOUKO-WEBP-01` through the Cloudflare R2 custom domain `https://img.eurekaimer.icu`; this migration retired the jsDelivr/raw.githubusercontent URLs for those objects. jsDelivr still serves non-gallery assets such as the pinned Fontsource stylesheet and the mermaid script. The 194 referenced images were converted from the old galleries; 171 became WebP and 23 kept their original bytes because WebP was larger. They remain remote assets, not bundled local covers. The old image-bed repositories have been retired.
- `src/pages/moments.astro` derives short-form dates from filenames through `src/utils/activity-utils.mjs`. Latest site activity is the maximum of post publication dates, later update dates, and moment filename dates; it must not reorder publication-based archives or use filesystem/Git timestamps.
- `config/content-languages.toml` pairs exact repository-relative paths. `src/pages/about/[...lang].astro` serves both About pages. Post translations live in `postTranslations`; only originals feed `posts` consumers such as the archive, RSS, and metadata API. The original owns the publish state, access controls, and Giscus discussion path.
- `src/components/controls/ArchivePanel.svelte` preserves publication-based ordering, year grouping, and the left `MM-DD` marker. Only an `updated` date strictly later than `published` appears as muted full-date metadata beside the timeline/title, including mobile. Reuse `I18nKey.updatedAt` and `formatDateToYYYYMMDD`; use semantic dates and accessible descriptions. No filesystem or Git timestamp fallback.
- `pnpm test:content` checks real rendered article pages; the server must be running. `pnpm test:authoring` tests nested creation and overwrite protection in temporary directories. `pnpm test:data` covers Steam-history behavior. Use browser evidence for archive hydration, filters, themes, keyboard navigation, and mobile layout.
- `pnpm exec node scripts/test-site-activity.mjs` covers activity-date boundaries. `pnpm exec node scripts/test-markdown-highlight.mjs` exercises the installed Astro Markdown compiler for delimiter, escape, nesting, code, math, and link semantics.
- `pnpm build` runs icon generation, local koma-bell synchronization, Steam refresh, Astro, and Pagefind. For non-preprocessing verification use `pnpm astro build` then `pnpm exec pagefind --site dist`; network integrations may still run. Never commit credentials or incidental generated snapshots.
- Preview with `pnpm dev` (Astro dev, `--port 4321 --host 127.0.0.1`) at <http://127.0.0.1:4321/blog/>. `base` is `/blog`, so a plain static server must expose `dist` under `/blog/`; mounting `dist` at the root breaks every `/_astro/` and content-image URL. `pnpm preview` exits with SIGSEGV (139) on this machine.
- Payload invariants: raster assets under `public/gallery`, `public/assets/images`, and `public/assets/music/cover` are WebP (convert, then keep the WebP only if smaller than the original); Fancybox JS and `fancybox.css` load on demand, so the lightbox stylesheet must not return to the page bundle, while `src/styles/fancybox-custom.css` stays in it; `MusicPlayer.astro` ships one bundled module that initialises every `[data-music-widget]` root and reads `window.__fireflyMusicConfig` published by `MusicManager` — never re-inline it per instance with `define:vars`.
- Social cards use the post cover, then a URL/public-path banner, then `siteConfig.defaultOgImage`; nothing is rendered at build time. Do not restore the deleted satori generator as it was: it fetched Noto Sans SC from Google at build time and, when that fetch failed, satori rendered the text layer blank. Any future generator must use the site's own fonts (Kalam, LXGW WenKai Screen) as local font files, because satori cannot read woff2.

## Deferred work

These are not implemented by the current pass. Review leads originated in static inspection and older ignored build artifacts unless runtime evidence is explicitly noted.

- [ ] Restrict `archive.astro` client-island props to id/title/tags/category/published/updated. It currently forwards full `post.data`; removing current passwords does not eliminate the structural private-frontmatter exposure risk.
- [ ] Broader agent skills/harness, engineering review, CI test execution, and reproducible-install improvements. Existing authoring/content checks and these concise rules are not a full harness or CI redesign.
- [ ] Reconcile stale upstream `public/robots.txt` with the generated robots route. The current production build confirmed that the public file causes Astro to skip the generated route.
- [ ] Review base-unsafe sitemap/RSS URLs and local-time publication-date discrepancies.
- [ ] Reconcile duplicate manga-snapshot writers and Steam refresh warnings that do not fail CI.

## Engineering principles

Test observable behavior and meaningful boundaries; use red/green/refactor for bug fixes. Prefer clear names and existing patterns over new abstractions. Isolate side effects, avoid unrelated formatting, and remove throwaway fixtures after smoke tests.

References: [TDD](https://martinfowler.com/bliki/TestDrivenDevelopment.html), [TDD cycles](https://blog.cleancoder.com/uncle-bob/2014/12/17/TheCyclesOfTDD.html), [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
