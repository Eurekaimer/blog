import { createTranslator } from "./translation-core";
import { en } from "./languages/en";
import { ja } from "./languages/ja";
import { ru } from "./languages/ru";
import { zh_CN } from "./languages/zh_CN";
import { zh_TW } from "./languages/zh_TW";

export type { Translation } from "./translation-core";

// Server-side dictionary: every bundled language is available to Astro pages.
// Client islands must import `./translation-client` instead, which keeps only
// `en` and `zh_CN` so unused dictionaries never reach the browser.
const { getTranslation, i18n } = createTranslator(
	{
		en: en,
		en_us: en,
		en_gb: en,
		en_au: en,
		zh_cn: zh_CN,
		zh_tw: zh_TW,
		ja: ja,
		ja_jp: ja,
		ru: ru,
		ru_ru: ru,
	},
	en,
);

export { getTranslation, i18n };
