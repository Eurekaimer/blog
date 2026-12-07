import { siteConfig } from "../../config";
import type I18nKey from "./i18nKey";

export type Translation = {
	[K in I18nKey]: string;
};

type LanguageMap = { [lang: string]: Translation };

/**
 * Build the translation helpers over a set of language dictionaries.
 * Keys are matched case-insensitively; `zh_cn` is the last-resort fallback
 * for keys missing in the active language.
 */
export function createTranslator(
	languages: LanguageMap,
	defaultTranslation: Translation,
) {
	function getTranslation(lang: string): Translation {
		return languages[lang.toLowerCase()] || defaultTranslation;
	}

	function i18n(key: I18nKey): string {
		const lang = siteConfig.lang || "en";
		const currentLang = getTranslation(lang);
		const value = currentLang[key];

		// 如果当前语言没有翻译（或为空），则使用中文作为备选
		if (!value && lang.toLowerCase() !== "zh_cn") {
			const chineseValue = languages.zh_cn?.[key];
			if (chineseValue) {
				return chineseValue;
			}
		}

		return value || defaultTranslation[key];
	}

	return { getTranslation, i18n };
}
