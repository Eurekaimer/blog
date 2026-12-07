import { en } from "./languages/en";
import { createTranslator } from "./translation-core";
import { zh_CN } from "./languages/zh_CN";

export type { Translation } from "./translation-core";

// Server-side dictionary: the site ships English and Simplified Chinese only.
// Client islands must import `./translation-client` instead, which keeps the
// same pair so unused dictionaries never reach the browser.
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
