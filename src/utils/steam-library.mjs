// Steam 默认过滤资料功能受限的游戏，包括部分刚上架的作品。
export const ownedGameOptions = {
	include_appinfo: "true",
	include_played_free_games: "true",
	include_family_licenses: "true",
	skip_unvetted_apps: "false",
};

/**
 * @typedef {{appid: number, name: string, playtime_forever?: number,
 * playtime_2weeks?: number, img_icon_url?: string, rtime_last_played?: number}} SteamGame
 * @param {SteamGame[]} owned
 * @param {SteamGame[]} recent
 */
export function summarizeSteamLibrary(owned, recent) {
	const byId = new Map(owned.map((game) => [game.appid, game]));
	for (const game of recent) {
		const previous = byId.get(game.appid);
		byId.set(game.appid, {
			...previous,
			...game,
			img_icon_url: previous?.img_icon_url || game.img_icon_url,
		});
	}

	const games = Array.from(byId.values(), (game) => ({
		...game,
		playtime_forever: game.playtime_forever ?? 0,
		playtime_2weeks: game.playtime_2weeks ?? 0,
	})).sort((a, b) => b.playtime_forever - a.playtime_forever);
	let totalPlayMinutes = 0;
	let recentPlayMinutes = 0;
	let playedGameCount = 0;
	for (const game of games) {
		totalPlayMinutes += game.playtime_forever;
		recentPlayMinutes += game.playtime_2weeks;
		if (game.playtime_forever > 0) playedGameCount++;
	}
	const first = games[0];
	return {
		games,
		stats: {
			totalPlayMinutes,
			recentPlayMinutes,
			gameCount: games.length,
			playedGameCount,
			topGame: playedGameCount
				? { appid: first.appid, name: first.name, playtime_forever: first.playtime_forever }
				: undefined,
		},
	};
}
