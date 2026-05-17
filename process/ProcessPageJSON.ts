import { JS_TOC } from "../front/front.ts";
import type { InputConfig } from "../config.ts";
import {
	type HTML,
	html,
	HTML0,
	htmlAttr,
	htmlRoot,
	htmlSec,
} from "../html.ts";
import Process from "./Process.ts";
import { dirname, join as joinPath } from "@std/path/posix";
import type { State } from "./State.ts";
import GenIndex from "./GenIndex.ts";

export type Element = string | [string, ...Element[]];

const INDEX: HTML = htmlSec`<?index_${Math.random() + ""}?>`;

/**
 * Take a special JSON and transform to rgular article web page.
 *
 * Page example:
 * ```json
 * {
 *   "title": "Thee title",
 *   "desc": "Th dscription, optionnal",
 *   "tags": ["tag1", "tag2"],
 *   "body": [
 *     "",
 *     "a simple text",
 *     "<br",
 *     "After the break",
 *     "/h1 Heading of first level with count"
 *     [
 *       "<div.classA.classB",
 *       "sub elment in the div",
 *       "\\< text with a '<' at beegin"
 *     ],
 *     "/import sub.part.json"
 *   ]
 * }
 * ```
 */
export default class ProcessJSON extends Process {
	static override inputExtension: string = ".page.json";

	/** If this tage */
	static #illgalHTMLTag = new Set([
		// https://validator.w3.org/feed/docs/warning/SecurityRisk.html
		"comment",
		"embed",
		"link",
		"listing",
		"meta",
		"noscript",
		"object",
		"plaintext",
		"script",
		"xmp",
	]);

	/** Recursive render element to HTML with actions. */
	static async renderElement(
		e: Element,
		actions: Record<
			string,
			(opt: string, content: HTML[]) => HTML | Promise<HTML>
		>,
	): Promise<HTML> {
		if (Array.isArray(e)) {
			if (e.length === 0) {
				return HTML0;
			}
			const content = await Promise.all(
				e.slice(1).map((sub) => this.renderElement(sub, actions)),
			);
			if (e[0].startsWith("/")) {
				const [_, name, opt = ""] = e[0].match(/^\/(\S+)(?: ([^]*))?/) ?? [];
				if (!actions[name]) throw new Error(`No action for: ${name}`);
				return await actions[name](opt, content);
			} else if (e[0].startsWith("\\")) {
				return html("", e[0].slice(1), content);
			} else {
				const tag = e[0].replace(/^<?/, "");
				if (this.#illgalHTMLTag.has(tag)) throw new Error(`Illegal tag ${tag}`);
				return html(tag, content);
			}
		} else {
			if (/^\/\S+/.test(e)) {
				const [_, name, opt] = e.match(/^\/(\S+)(?: ([^]*))?/) ?? [];
				if (!actions[name]) {
					throw new Error(`Unknown action ${JSON.stringify(name)}`);
				}
				return actions[name](opt, []);
			} else if (/^<[\w.]+ /.test(e)) {
				const [_, tag, rest] = e.match(/^<([\w.]+) ([^]*)/) ?? [];
				if (this.#illgalHTMLTag.has(tag)) throw new Error(`Illegal tag ${tag}`);
				return html(tag, rest);
			} else if (e.startsWith("\\")) {
				return html("", e.slice(1));
			} else {
				return html("", e);
			}
		}
	}

	static customActions: (
		config: InputConfig,
		path: string,
	) => Record<string, (opt: string, content: HTML[]) => HTML | Promise<HTML>> =
		(_, _1) => ({});

	/**
	 * An object that handle '/xxx' element. The key are not slash preceded.
	 * To custom action list, overide [customActions].
	 */
	static #actions(
		config: InputConfig,
		path: string,
	): Record<string, (opt: string, content: HTML[]) => HTML | Promise<HTML>> {
		let h1 = 0, h2 = 0, h3 = 0;
		return Object.assign(
			{
				h1(opt, content) {
					h1++;
					h2 = h3 = 0;
					return html("h1", `${h1}. `, opt, content);
				},
				h2(opt, content) {
					h2++;
					h3 = 0;
					return html("h2", `${h1}.${h2}. `, opt, content);
				},
				h3(opt, content) {
					h3++;
					return html("h3", `${h1}.${h2}.${h3}. `, opt, content);
				},
				a(href) {
					return htmlAttr`a href="${href}"`(href);
				},
				import: async function (opt, _content) {
					try {
						const data = JSON.parse(
							await config.readTextFile(joinPath(dirname(path), opt)),
						) as Element;
						return await ProcessJSON.renderElement(["", ...data], this);
					} catch (cause) {
						throw new Error(`Err when process '${opt}': ${cause}`);
					}
				},
				index(_opt, _content) {
					return INDEX;
				},
			} as Record<
				string,
				(opt: string, content: HTML[]) => HTML | Promise<HTML>
			>,
			this.customActions(config, path),
		);
	}

	/** Parse JSON data, an render the page.
	 * To custom output, oveerride this method.
	 * @returns The output HTML page.
	 */
	static override async process(
		config: InputConfig,
		path: string,
		data: string,
	): Promise<(state: State) => string> {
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

		const page = htmlRoot(
			"html lang=" + this.lang,
			html("head", [
				htmlSec`<meta charset=utf-8>`,
				htmlSec`<meta name=viewport content="width=device-width,initial-scale=1">`,
				html("title", title),
				!!desc && htmlSec`<meta name=description content='${desc}'>`,
				this.STYLE,
			]),
			html(
				"body.withtoc",
				html("nav id=toc"),
				html(
					"div",
					html(
						"header",
						!!tags.length && `[ #${tags.join(" #")} ]`,
						html("div.title", title),
						this.splitPath(path),
						desc ? html("p.desc", desc) : "",
					),
					html(
						"main",
						await this.renderElement(
							["", ...body],
							this.#actions(config, path),
						),
					),
				),
				JS_TOC,
			),
		);

		return (state: State) =>
			page.replaceAll(
				INDEX.h,
				() => GenIndex.htmlIndex(dirname(path), state.index).h,
			);
	}
}
