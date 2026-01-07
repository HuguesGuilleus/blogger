import type { Config } from "../config.ts";
import { type HTML, html, htmlAttr, htmlRoot, htmlSec } from "../html.ts";
import Process from "./Process.ts";
import { JS_SEARCH } from "../front/front.ts";

/**
 * Generated index from `config.output_index()`.
 *
 * Call this process after other process.
 */
export default class ProcessIndex {
	static async processAll(config: Config): Promise<void> {
		const index = config.output_index().sort();

		const dir = new Set<string>(["/"]);
		const getDir = (p: string) => p.replace(/\/[^/]*$/, "");
		for (let p of index) {
			for (p = getDir(p); p != ""; p = getDir(p)) {
				dir.add(p + "/");
			}
		}

		for (const path of dir) {
			if (index.includes(path + "index.html")) continue;
			await config.output(path + "index.html", this.generate(path, index));
		}
	}

	/** Generate the index.html pagee for thee directory [path].
	 * @param index Index of all output files.
	 */
	static generate(
		path: string,
		index: string[],
	): string {
		const files = index
			.filter((p) => p.startsWith(path))
			.map((p) => p.replace(path, ""));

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
				html("main", this.html_index(files)),
			),
		);
	}

	/**
	 * Create a search box and a index of file path.
	 * @param files List of files path to print.
	 * @returns
	 */
	static html_index(files: string[]): HTML {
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
