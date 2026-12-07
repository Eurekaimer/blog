import type { CommentConfig } from "@/types/config";

export const commentConfig: CommentConfig = {
	// 评论系统类型："giscus" 启用 Giscus，"none" 关闭评论。
	// 默认保持 "none"：先到 https://giscus.app 为下方仓库生成 repoId 与 categoryId，
	// 把两项 ID 填好后再改成 "giscus"，否则评论会写入旧模板的 Discussions。
	type: "none",

	// giscus 评论系统配置
	giscus: {
		// 评论所在的 GitHub 仓库，格式为 owner/repo
		repo: "Eurekaimer/blog",
		// 仓库 ID：在 https://giscus.app 选择该仓库后生成，形如 "R_kgDO..."
		repoId: "",
		// Discussion 分类名称，需与 GitHub 仓库中的分类一致
		category: "General",
		// 分类 ID：同样在 https://giscus.app 生成，形如 "DIC_kwDO..."
		categoryId: "",
		// 文章与 Discussion 的映射方式："pathname"、"url"、"title"、"og:title" 或 "specific"
		// 使用 "specific" 时以文章路径作为 term
		mapping: "pathname",
		// 严格匹配映射：1 启用，0 关闭
		strict: "0",
		// 是否启用表情回应
		reactionsEnabled: "1",
		// 是否向父页面发送 Discussion 元数据
		emitMetadata: "1",
		// 评论输入框位置："top" 或 "bottom"
		inputPosition: "top",
		// 界面语言
		lang: "zh-CN",
		// 加载方式："lazy" 或 "eager"
		loading: "lazy",
	},
};
