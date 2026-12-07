// Client-side dictionary. Astro pages use `./translation` (all languages);
// browser islands only need the site language and its English fallback, so
// `ja`, `ru`, and `zh_TW` stay out of client chunks.
import { createTranslator } from "./translation-core";
import { en } from "./languages/en";
import { zh_CN } from "./languages/zh_CN";

const { getTranslation, i18n } = createTranslator(
	{
		en: en,
		en_us: en,
		en_gb: en,
		en_au: en,
		zh_cn: zh_CN,
	},
	en,
);

export { getTranslation, i18n };
