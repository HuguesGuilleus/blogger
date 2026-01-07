import { type HTML, html } from "../../html.ts";

const goKeyword = new Set([
	"break",
	"case",
	"chan",
	"const",
	"continue",
	"default",
	"defer",
	"else",
	"fallthrough",
	"for",
	"func",
	"go",
	"goto",
	"if",
	"import",
	"interface",
	"map",
	"package",
	"range",
	"return",
	"select",
	"struct",
	"switch",
	"type",
	"var",

	"true",
	"false",
	"nil",
]);

export function* langGO(data: string): Generator<string | HTML> {
	for (
		const token of data.split(
			/(\/\/.*?\r?\n|\/\*.*?\*\/|\r?\n|[\w_]+|0[xXoO]\d+|\d+|"(?:\\"|[^"])*")/gs,
		)
	) {
		if (token.startsWith("//")) {
			yield html("span.cc", token.replace(/\r?\n/, ""));
			yield "\n";
		} else if (token.startsWith("/*")) {
			for (const sub of token.split(/(\r?\n)/)) {
				yield sub.endsWith("\n") ? "\n" : html("span.cc", sub);
			}
		} else if (token.endsWith("\n")) {
			yield "\n";
		} else if (token.startsWith('"')) {
			yield html("span.cs", token);
		} else if (/^\d+/.test(token)) {
			yield html("span.cn", token);
		} else if (goKeyword.has(token)) {
			yield html("span.ck", token);
		} else if (/[\w_]+/.test(token)) {
			yield html("span.ci", token);
		} else {
			yield token;
		}
	}
}
