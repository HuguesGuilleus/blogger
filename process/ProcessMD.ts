import { render as renderMD, Renderer } from "@deno/gfm";

import type { Config } from "../config.ts";
import { type HTML, html, htmlRoot, htmlSec } from "../html.ts";
import { JS_TOC } from "../front/front.ts";
import Process from "./Process.ts";

/** Render markdown file as HTML page. */
export default class ProcessMD extends Process {
	static override inputExtension: string = ".md";
	static override outputExtension: string = ".html";

	static override process(
		_config: Config,
		path: string,
		markdown: string,
	): Promise<string> | string {
		const title = (path.split("/").pop() ?? "").replace("\.md$", "");
		return htmlRoot(
			"html lang=" + this.lang,
			html("head", [
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", path),
				this.STYLE,
			]),
			html(
				"body.withtoc",
				html("nav id=toc"),
				html(
					"div",
					html("header", html("div.title", title), this.splitPath(path)),
					html("main", RenderMarkdown(markdown)),
				),
				JS_TOC,
			),
		);
	}
}

/** Render a markdown content to HTML.
 * @return Is not a completee HTML page.
 */
export function RenderMarkdown(content: string): HTML {
	class MyRender extends Renderer {
		constructor() {
			super();
		}
		override heading(
			text: string,
			level: 1 | 2 | 3 | 4 | 5 | 6,
			_raw: string,
		): string {
			return `<h${level}>${text}</h${level}>`;
		}
	}
	return {
		h: renderMD(content, {
			allowIframes: false,
			renderer: new MyRender(),
		}),
	};
}
