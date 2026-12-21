# Eurekaimer Blog

An [Astro](https://astro.build/) static site based on [Firefly](https://github.com/CuteLeaf/Firefly), which derives from [fuwari](https://github.com/saicaca/fuwari), published at <https://www.eurekaimer.icu/blog/>.

## Features

- Long-form Markdown and MDX posts with categories, tags, RSS, and Pagefind search.
- Separate Chinese and English pages for About and paired posts, with a keyboard-accessible language switch.
- Publication-based archives that can also show a later modification date without disturbing chronology.
- Post cards show the modification date alongside the publication date when the post was updated later, plus an estimated reading time.
- Short-form posts, photo galleries with a lightbox, and Bangumi collection pages.
- Steam library and playtime statistics backed by historical snapshots.
- Friends, guestbook, sponsor, and About pages; post covers double as Open Graph images, with a site-wide fallback.
- Light and dark themes with switchable banner and layout modes.
- Inline `==highlighted==` marks rendered as semantic highlights in both themes.
- Site text pairs Kalam for Latin letters and digits with LXGW WenKai Screen for CJK, while code, math, and icon fonts keep their own families.

Steam trend windows summarize the nearest available snapshots rather than fixed 7- or 30-day ranges.

## Automation

- [Deploy workflow](.github/workflows/deploy.yml): builds and deploys to GitHub Pages on `master` pushes or manual dispatch.
- [Build workflow](.github/workflows/build.yml): runs checks, tests, and the Astro build for pull requests or manual dispatch.
- [Snapshot workflow](.github/workflows/update-snapshots.yml): runs daily at 16:10 UTC; the Steam script records a new snapshot at most once every four days, so a missed run is caught up on the next day, while manual dispatch forces a refresh. A failed Steam refresh fails the workflow; a Bangumi failure warns and keeps the previous snapshot. Changed data files are committed and pushed.

## Local preview

Run `pnpm dev` and open <http://127.0.0.1:4321/blog/>. The site sets `base: "/blog"`, so any other server must expose `dist` under `/blog/`; serving `dist` at the domain root returns 404 for every `/_astro/` and content-image URL. On this machine `pnpm preview` exits with SIGSEGV (139), so use the dev server for visual inspection. Pagefind search needs `pnpm build`, or `pnpm exec pagefind --site dist` after `pnpm astro build`.

## Contributing

See [AGENTS.md](AGENTS.md) for contribution rules and [project memory](agents/memory.md) for established requirements and deferred work. Commits use English Conventional Commit subjects, one concern per commit.

Split authored posts into language folders: originals in `content/posts/<category>_zh/` and English translations in `content/posts/<category>_en/` with matching filenames, for example `summary_zh/2025-year-in-review.md` and `summary_en/2025-year-in-review.md`. The translation's frontmatter has only `title` and `description`; the original controls publication dates, cover, tags, drafts, and passwords. Unpaired originals publish normally, but unregistered English files have no route. The posts loader strips the `_zh` suffix from collection IDs, so public routes remain `/posts/<category>/<slug>/`.

Register each pair in [`config/content-languages.toml`](config/content-languages.toml) as a `[[posts]]` entry with `zh` and `en` paths. Use exact paths relative to the repository root, not slugs or URLs. The `[about]` table points to the two Markdown files in `content/spec/`. English pages append `en/` to the original URL. Restart `pnpm dev` after changing the pairing file so Astro regenerates its static paths.

Post format, frontmatter, reading time, and Chinese/English typography are documented in [`content/posts/README.md`](content/posts/README.md). Run `pnpm format:posts` to format Markdown under `content/posts/` and `pnpm check:posts` to verify it without writing.

Write each moment as `content/moments/YYYY/MM/YYYY-MM-DD-HHmm.md` in local time. Use `2322` if only the date is known. Run `pnpm format:moments` to format all months or `pnpm check:moments` to check without writing.

## License

The project uses the [MIT License](LICENSE), copyright 2024 saicaca. Retain the license and upstream copyright notices when redistributing it.
