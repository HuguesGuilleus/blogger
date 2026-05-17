import type { InputConfig } from "../config.ts";
import { JS_TOC } from "../front/front.ts";
import { type HTML, html, htmlAttr, htmlRoot, htmlSec } from "../html.ts";
import { lang } from "./lang/mod.ts";
import Process from "./Process.ts";
import { RenderMarkdown } from "./ProcessMD.ts";
import type { State } from "./State.ts";

/** Process directory with `.gist` extension. */
export default class GenKata {
	static async processAll(state: State, config: InputConfig): Promise<void> {
		const katas = new Set(
			config.index.flatMap((p) => {
				const position = p.indexOf(".kata/");
				if (position < 0) return [];
				return [p.slice(0, position + 6)];
			}),
		);
		for (const base of katas) {
			state.blobs.set(
				base + "index.html",
				await this.#index(state, config, base),
			);
		}
	}

	static async #index(
		state: State,
		config: InputConfig,
		base: string,
	): Promise<string> {
		const files = new Map<string, string | Uint8Array>();
		for (const p of config.index.filter((p) => p.startsWith(base))) {
			const data = await config.readFile(p);
			state.blobs.set(p, data);
			try {
				files.set(p, new TextDecoder("utf-8", { fatal: true }).decode(data));
			} catch (_) {
				files.set(p, data);
			}
		}

		const readme = files.get(base + "README.md");
		files.delete(base + "README.md");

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
						Array.from(files).map((
							[path, data],
						) => [renderFile(path.replace(base, ""), data)]),
					),
				),
				JS_TOC,
			),
		);
	}
}

function renderFile(
	path: string,
	data: string | Uint8Array,
): HTML {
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
