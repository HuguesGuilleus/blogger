import type { Config } from "../config.ts";
import { html, htmlRoot, htmlSec } from "../html.ts";
import Process from "./Process.ts";

/** Render `.txt` filee inside basic HTML page. */
export default class ProcessTXT extends Process {
	static override inputExtension: string = ".txt";
	static override outputExtension: string = ".html";

	static override process(_config: Config, path: string, data: string): string {
		const [title = path, ...lines] = data.split(/\r?\n\r?\n/);

		return htmlRoot(
			"html lang=" + this.lang,
			html("head", [
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", title),
				this.STYLE,
			]),
			html(
				"body",
				html("header", html("div.title", title), this.splitPath(path)),
				lines.map((line) => html("p", line.replaceAll(/\r?\n/g, " "))),
			),
		);
	}
}
