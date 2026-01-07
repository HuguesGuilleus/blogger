import type { Config } from "../config.ts";
import { JS_TOC } from "../front/front.ts";
import { type HTML, html, htmlAttr, htmlRoot, htmlSec } from "../html.ts";
import { lang } from "./lang/mod.ts";
import Process from "./Process.ts";
import { RenderMarkdown } from "./ProcessMD.ts";

/** Process directory with `.gist` extension. */
export default class ProcessGist {
	static async processAll(config: Config): Promise<void> {
		const gists = new Set(
			config.index
				.filter((p) => p.includes(".gist/"))
				.map((p) => p.replace(/\.gist\/.*/, ".gist/")),
		);
		for (const g of gists) {
			await config.output(g + "index.html", await this.index(config, g));
		}
	}

	static async index(config: Config, base: string): Promise<string> {
		const files = new Map<string, string | Uint8Array>();
		for (const p of config.index.filter((p) => p.startsWith(base))) {
			const data = await config.readFile(p);
			config.output(p, data);
			try {
				files.set(p, new TextDecoder("utf-8", { fatal: true }).decode(data));
			} catch (_) {
				files.set(p, data);
			}
		}

		function renderFile(path: string, data: string | Uint8Array): HTML {
			path = path.replace(base, "");
			const h1 = htmlAttr`h1 id=':${path}'`(
				"=== ",
				path,
				" ",
				htmlAttr`a.fileA href='${path}'`(""),
			);
			if (typeof data === "string" && path.endsWith(".md")) {
				return html("", h1, html("div.fileText", RenderMarkdown(data)));
			} else if (typeof data === "string") {
				const lines: (string | HTML)[][] = [[]];
				for (const e of lang(path, data)) {
					if (e === "\n") {
						lines.push([]);
					} else {
						lines[lines.length - 1].push(e);
					}
				}
				return html(
					"",
					h1,
					html("pre.file", lines.map((line) => html("div", ...line))),
				);
			} else {
				return h1;
			}
		}

		const readme = files.get("README.md");
		files.delete("README.md");

		const title = base.replace(/\/([^/]+)\//, "$1");
		return htmlRoot(
			"html lang=en",
			html(
				"head",
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", title),
				Process.STYLE,
			),
			html(
				"body.w.withtoc",
				html("nav id=toc"),
				html(
					"div",
					html("header", html("div.title", title), Process.splitPath(base)),
					html(
						"main",
						!!readme && renderFile("README.md", readme),
						Array.from(files).map(([path, data]) => [renderFile(path, data)]),
					),
				),
				JS_TOC,
			),
		);
	}
}
