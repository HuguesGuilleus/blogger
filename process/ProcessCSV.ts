import { basename } from "@std/path/posix/basename";
import type { Config } from "../config.ts";
import { html, htmlRoot, htmlSec } from "../html.ts";
import { Process } from "./mod.ts";
import * as csv from "@std/csv";

export default class ProcessCSV extends Process {
	static override inputExtension: string = ".csv";

	static override process(_config: Config, path: string, data: string): string {
		const title = basename(path).replace(/\.csv$/, "");
		const [head = [], ...lines] = csv.parse(data);

		return htmlRoot(
			"html lang=" + this.lang,
			html("head", [
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", title),
				this.STYLE,
			]),
			html(
				"body.w",
				html("header", html("div.title", title), this.splitPath(path)),
				html(
					"table",
					html("tr", head.map((cell) => html("th", cell))),
					lines.slice(1).map((line) =>
						html("tr", line.map((cell) => html("td", cell)))
					),
				),
			),
		);
	}
}
