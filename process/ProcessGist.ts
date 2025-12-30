import type { Config } from "../config.ts";
import { type HTML, html, htmlRoot, htmlSec } from "../html.ts";
import { render as renderMD } from "@deno/gfm";
import { STYLE } from "../front/front.ts";

/** @experimental */
export default class ProcessGist {
	static STYLE: HTML = STYLE;

	static async processAll(config: Config): Promise<void> {
		const gists = config.index
			.filter((p) => p.endsWith(".gist/README.md"))
			.map((p) => p.replace(/README\.md$/, ""));

		for (const g of gists) {
			await config.output(g + "index.html", await this.index(config, g));
		}
	}

	static async index(config: Config, path: string): Promise<string> {
		const files = config.index.filter((p) => p.startsWith(path));
		for (const p of files) {
			await config.output(p, await config.readFile(p));
		}

		const title = path.replace(/\/([^/]+)\/.gist\//, "$1");
		return htmlRoot(
			"html lang=en",
			html(
				"head",
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", title),
				this.STYLE,
			),
			html(
				"body",
				html("header", title),
				html(
					"nav.files",
					html(
						"ul",
						files
							.map((p) => p.slice(path.length))
							.map((p) => html("li", p)),
					),
				),
				html("main", {
					h: renderMD(await config.readTextFile(path + "README.md")),
				}),
			),
		);
	}
}
