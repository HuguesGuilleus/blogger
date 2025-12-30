import { JS_TOC } from "../front/front.ts";
import type { Config } from "../config.ts";
import { type HTML, html, htmlRoot, htmlSec } from "../html.ts";
import Process from "./Process.ts";

/** @experimental */
export default class ProcessJSON extends Process {
	static override inputExtension: string = ".page.json";
	static override outputExtension: string = ".html";

	static override process(_config: Config, path: string, data: string): string {
		const {
			title = path,
			desc = "",
			tags = [],
			body,
		} = JSON.parse(data) as {
			title?: string;
			desc?: string;
			tags: string[];
			body: Element[];
		};

		let art = 0;
		const actions = {
			h1(content: HTML[]) {
				return html("h1", content);
			},
			art(content: HTML[]) {
				return html("p", html("b", `Article ${++art}.`), " ", content);
			},
		} as Record<string, (content: HTML[]) => HTML>;

		function renderElement(e: Element): HTML {
			if (Array.isArray(e) && e[0].startsWith("/")) {
				return actions[e[0].slice(1)](e.slice(1).map(renderElement));
			} else if (Array.isArray(e)) {
				return html(e[0].replace(/^<?/, ""), e.slice(1).map(renderElement));
			} else if (typeof e === "string" && /^<[\w.]+ /.test(e)) {
				const [tag] = e.split(" ");
				return html(tag.substring(1), e.substring(tag.length + 1));
			} else if (typeof e === "string" && /^\/\w+ /.test(e)) {
				const [_, tag, rest] = e.match(/^\/(\w+) ([^]*)/) ?? [];
				return actions[tag]?.([html("", rest)]);
			} else {
				return html("", e);
			}
		}

		return htmlRoot(
			"html lang=" + this.lang,
			html("head", [
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", title),
				desc ? htmlSec`<meta name=description content='${desc}'>` : "",
				this.STYLE,
			]),
			html(
				"body.withtoc",
				html("nav id=toc"),
				html(
					"div",
					html(
						"header",
						tags.length ? `[ #${tags.join(" #")} ]` : "",
						html("div.title", title),
						this.splitPath(path),
						desc ? html("p.desc", desc) : "",
					),
					html("main", renderElement(["", ...body])),
				),
				JS_TOC,
			),
		);
	}
}

export type Element = string | [string, ...Element[]];
