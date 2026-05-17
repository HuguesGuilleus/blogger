import type { InputConfig } from "../config.ts";
import { STYLE } from "../front/front.ts";
import { type HTML, html, htmlSec } from "../html.ts";
import type { State } from "./State.ts";

/** A generic class to apply one process on files with a specific extension.
 * Only use as static.
 */
export default class Process {
	/** The file input extension. */
	static inputExtension: string = "";
	/** The file output extention. */
	static outputExtension: string = ".html";

	/** The output default lang. */
	static lang: string = "fr";
	/** A useful style sheet, ready to add in the HTML page. */
	static STYLE: HTML = STYLE;

	/**
	 * Search all files with `inputExtension` and call `process`.
	 * @param config
	 */
	static async processAll(state: State, config: InputConfig): Promise<void> {
		const targets = config.index
			.filter((p) => p.endsWith(this.inputExtension));
		for (const p of targets) {
			const outputPath = p.slice(0, -this.inputExtension.length) +
				this.outputExtension;
			try {
				const data = await config.readTextFile(p),
					content = await this.process(config, p, data);
				if (typeof content === "string") {
					state.blobs.set(outputPath, content);
				} else {
					state.waiting.set(outputPath, content);
				}
			} catch (err) {
				state.blobs.set(outputPath, String(err));
				console.warn("Error in", p, ":", err);
			}
		}
	}

	/**
	 * For each matched file, process and return the output.
	 * Overide this method with custom output.
	 * @param _config Configuration
	 * @param _path Source file path.
	 * @param _data File data
	 */
	static process(
		_config: InputConfig,
		_path: string,
		_data: string,
	): Promise<string> | string | Promise<(state: State) => string> {
		throw new Error("no implemented");
	}

	/**
	 * Return a printed path with all part in a specific anchor rlative link.
	 *
	 * ```ts
	 * import { assertEquals } from "@std/assert";
	 *
	 * assertEquals(
	 * 	Process.splitPath("/a.html").h,
	 * 	`<div><a href=.> / </a><a href=''>a.html</a></div>`,
	 * );
	 *
	 * assertEquals(
	 * 	Process.splitPath("/dir/a.html").h,
	 * 	`<div><a href=../ > / </a><a href=.>dir / </a><a href=''>a.html</a></div>`,
	 * );
	 *
	 * assertEquals(
	 * 	Process.splitPath("/dir/sub/a.html").h,
	 * 	`<div>` +
	 * 		`<a href=../../ > / </a>` +
	 * 		`<a href=../ >dir / </a>` +
	 * 		`<a href=.>sub / </a>` +
	 * 		`<a href=''>a.html</a>` +
	 * 		`</div>`
	 * );
	 * ```
	 */
	static splitPath(path: string): HTML {
		if (path == "/") {
			return html("div", htmlSec`<a href=''>/</a>`);
		}

		function back(i: number, length: number): string {
			if (i + 1 == length) return "''";
			if (i + 2 == length) return ".";
			return "../".repeat(length - i - 2) + " ";
		}

		return html(
			"div",
			path.split("/")
				.map((p, i, { length }) =>
					html(
						`a href=` + back(i, length),
						p,
						i + 1 !== length ? " / " : "",
					)
				),
		);
	}
}
