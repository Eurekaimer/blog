import type { GalleryConfig } from "@/types/config";

// 相册配置
export const galleryConfig: GalleryConfig = {
	// 相册列表
	albums: [
		// 支持jpg/png/webp/avif/gif格式
		// id: 相册唯一标识符（用于目录命名和URL路径），比如设置：id: "liz-and-blue-bird", 对应 public/gallery/liz-and-blue-bird/目录
		// cover: 手动指定封面图（可选，不填会把cover.*文件作为封面图，如果没有cover.*文件，则使用第一张图片作为封面图）
		// name: 相册名称
		// description: 相册描述
		// location: 相册拍摄地点
		// date: 相册日期，格式为 YYYY-MM-DD，用于排序和显示
		// tags: 相册标签，用于分类和过滤
		// 每添加一个数组项就相当于添加了一个相册，记得在 public/gallery/ 目录下创建对应的子目录并放入图片
		{
			id: "snow-of-penglai",
			name: "蓬莱的雪",
			description: "《蓬莱的雪》（Snow of Penglai）的游戏画面。",
			date: "2026-12-21",
			tags: ["蓬莱的雪", "游戏"],
		},
		{
			id: "konosuba",
			name: "为美好的世界献上祝福！",
			description: "动画《为美好的世界献上祝福！》（KonoSuba）的截图。",
			date: "2026-12-15",
			tags: ["KonoSuba", "动画"],
		},
		{
			id: "os-lab",
			name: "操作系统实验室",
			description: "Swift 3 上的 Arch Linux 和 Gentoo 系统信息，还有一张 Gentoo 梗图。",
			date: "2026-12-12",
			tags: ["Linux", "Arch Linux", "Gentoo"],
		},
		{
			id: "ansy",
			name: "Ansy · Dear Santa",
			description: "一封写给圣诞老人的信。",
			date: "2026-12-12",
			tags: ["Ansy", "插画"],
		},
		{
			id: "rust-jokes",
			name: "Rust 笑话",
			description: "Rust 编程笑话的截图。",
			date: "2026-11-13",
			tags: ["Rust", "编程", "笑话"],
		},
		{
			id: "akuma-no-riddle",
			name: "悪魔のリドル",
			description: "动画《悪魔のリドル》（恶魔之谜）的截图。",
			date: "2026-10-13",
			tags: ["悪魔のリドル", "动画", "百合"],
		},
		{
			id: "math-news",
			name: "数学摘录",
			description: "关于数学研究、理解与 AI 协作的文字摘录。",
			date: "2026-10-03",
			tags: ["数学", "人工智能", "摘录"],
			cover: "/gallery/math-news/math-news-02.webp",
		},
		{
			id: "love-or-game-over",
			name: "不恋爱就完蛋了",
			description: "《不恋爱就完蛋了》的游戏画面。",
			date: "2026-10-03",
			tags: ["不恋爱就完蛋了", "游戏", "百合"],
			cover: "/gallery/love-or-game-over/love-or-game-over-02.webp",
		},
		{
			id: "koi-yori-aoku",
			name: "恋より青く",
			description: "《恋より青く》漫画中的画面与对白摘录。",
			date: "2026-10-03",
			tags: ["恋より青く", "漫画", "百合"],
			cover: "/gallery/koi-yori-aoku/koi-yori-aoku-01.webp",
		},
		{
			id: "amayo-no-tsuki",
			name: "雨夜明月",
			description: "《雨夜明月》漫画中的画面与对白摘录。",
			date: "2026-10-03",
			tags: ["雨夜明月", "漫画", "百合"],
			cover: "/gallery/amayo-no-tsuki/amayo-no-tsuki-04.webp",
		},
		{
			id: "liz-and-blue-bird",
			name: "莉兹与青鸟",
			description:
				"改编自《吹响！上低音号》的剧场版动画，描绘铠冢霙与伞木希美之间纤细摇曳的距离。",
			date: "2026-09-13",
			tags: ["莉兹与青鸟", "京都动画"],
			cover: "/gallery/liz-and-blue-bird/liz-and-blue-bird-18.webp",
		},
	],

	// 瀑布流最小列宽(px)，浏览器根据容器宽度自动计算列数，默认 240
	// 值越小列数越多，值越大列数越少
	columnWidth: 240,
};
