import type { Output } from "../config.ts";
import { type HTML, html, htmlAttr, htmlRoot, htmlSec } from "../html.ts";
import Process from "./Process.ts";
import { JS_SEARCH } from "../front/front.ts";
import type { State } from "./mod.ts";

/**
 * Auto generated index.
 */
export default class GenIndex {
	/**
	 * @param param0 The State with all generated file
	 * @param output To save generated index file.
	 */
	static async processAll({ index }: State, output: Output): Promise<void> {
		const dir = new Set<string>(["/"]);
		const getDir = (p: string) => p.replace(/\/[^/]*$/, "");
		for (let p of index) {
			for (p = getDir(p); p != ""; p = getDir(p)) {
				dir.add(p + "/");
			}
		}

		for (const path of dir) {
			if (index.includes(path)) continue;
			await output(path + "index.html", this.generate(path, index));
		}
	}

	/** Generate the index.html page for thee directory [path].
	 * @param index Index of all output files.
	 */
	static generate(path: string, index: string[]): string {
		return htmlRoot(
			"html lang=en",
			html("head", [
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", "Index ", path),
				Process.STYLE,
			]),
			html(
				"body",
				html("header", html("div.title", "INDEX"), Process.splitPath(path)),
				html("main", this.htmlIndex(path, index)),
			),
		);
	}

	/**
	 * Create a search box and a index of file path.
	 * @param files List of files path to print.
	 * @returns
	 */
	static htmlIndex(path: string, index: string[]): HTML {
		const files = index
			.filter((p) => p.startsWith(path))
			.map((p) => p.replace(path, ""));

		return html(
			"",
			html("input id=s type=search placeholder=Search"),
			html(
				"ul",
				files.map((p) => html("li.si", htmlAttr`a href='${p}'`(p))),
			),
			JS_SEARCH,
		);
	}
}
