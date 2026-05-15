import { escape } from "@std/html";

/** A basic wrap to check that is a escaped HTML */
export interface HTML {
	h: string;
}

/** A string template. The values are escaped. */
export function htmlSec(t: TemplateStringsArray, ...values: string[]): HTML {
	let h = "";
	for (const i in values) {
		h += t[i] + escape(values[i]);
	}
	h += t[t.length - 1];
	return { h };
}

/** A string template to create tag with attributes. The values are escaped. */
export function htmlAttr(
	t: TemplateStringsArray,
	...values: string[]
): (...children: CHILDREN[]) => HTML {
	let tag = "";
	for (const i in values) {
		tag += t[i] + escape(values[i]);
	}
	tag += t[t.length - 1];
	return (...children) => html(tag, ...children);
}

/** All allowed value for {@linkcode htmlRoot} or {@linkcode html}.
 * False valus is ignored.
 * String are escaped.
 * HTML is merged.
 * Same process for array items.
 */
export type CHILDREN = false | string | HTML | CHILDREN[];

/** Return full HTML page. */
export function htmlRoot(tag: string, ...children: CHILDREN[]): string {
	return `<!DOCTYPE html>` + html(tag, ...children).h;
}

/**
 * Create a html element.
 * @param tag The tag with escaped attributes.
 * @param children children. Is simple string, auto escape it.
 * @returns The HTML element.
 *
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(
 *   html("div.classA.classB hidden id=h5", "Hello <").h,
 *   `<div class="classA classB" hidden id=h5>Hello &lt;</div>`
 * )
 * ```
 */
export function html(tag: string, ...children: CHILDREN[]): HTML {
	if (tag == "") {
		return { h: renderChildren(children) };
	}

	const [tagNameAndClasses, tagEnd = ""] = tag.split(/(\ .*)/);
	const [rawTagName, ...classNames] = tagNameAndClasses.split(".");
	const tagName = rawTagName || "div";

	let h = "<" + tagName;
	if (classNames.length == 1) h += ` class=${classNames[0]}`;
	if (classNames.length > 1) h += ` class="${classNames.join(" ")}"`;
	h += tagEnd;
	h += ">";

	h += renderChildren(children);

	if (!notClosingTag.has(tagName)) {
		h += `</${tagName}>`;
	}

	return { h };
}

/// A simple empty [`HTML`].
export const HTML0: HTML = html("");

function renderChildren(children: CHILDREN): string {
	let h = "";
	function append(child: CHILDREN) {
		if (Array.isArray(child)) {
			child.forEach(append);
		} else if (child === false) {
			// do nothing
		} else if (typeof child === "string") {
			h += escape(child);
		} else {
			h += child?.h ?? "";
		}
	}
	append(children);
	return h;
}

const notClosingTag = new Set([
	// Source: https://html.spec.whatwg.org/multipage/syntax.html#elements-2
	// Do not close
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"source",
	"track",
	"wbr",
	// Because not necessary in list.
	"li",
	// we chose to not close these tag
	"html",
	"body",
]);
