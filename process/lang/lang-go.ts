import { type HTML, html } from "../../html.ts";
import { Tags } from "./tag.ts";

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
]);

const goValue = new Set([
	"true",
	"false",
	"nil",
]);

export function* langGO(data: string): Generator<string | HTML> {
	for (
		const token of data.split(
			/(\/\/.*?\r?\n|\/\*.*?\*\/|\r?\n|[\w_]+|0[xXoO]\d+|\d+|"(?:\\"|[^"])*"|'(?:\'|[^'])')/gs,
		)
	) {
		if (token.startsWith("//")) {
			yield html(Tags.Comment, token.replace(/\r?\n/, ""));
			yield "\n";
		} else if (token.startsWith("/*")) {
			for (const sub of token.split(/(\r?\n)/)) {
				yield sub.endsWith("\n") ? "\n" : html(Tags.Comment, sub);
			}
		} else if (token.endsWith("\n")) {
			yield "\n";
		} else if (token.startsWith("'") || token.startsWith('"')) {
			yield html(Tags.String, token);
		} else if (/^\d+/.test(token)) {
			yield html(Tags.Number, token);
		} else if (goKeyword.has(token)) {
			yield html(Tags.Keyword, token);
		} else if (goValue.has(token)) {
			yield html(Tags.LangValue, token);
		} else if (/[\w_]+/.test(token)) { ////////////////////////
			yield html(Tags.Identifier, token);
		} else {
			if (token) yield token;
		}
	}
}

Deno.test("lang-go", async () => {
	const { assertEquals } = await import("@std/assert");
	assertEquals(
		Array.from(langGO(`package main // comment
/*a
b*/
/*c*/
var v = []any{true, 1, 'H'}
`)),
		[
			html(Tags.Keyword, "package"),
			" ",
			html(Tags.Identifier, "main"),
			" ",
			html(Tags.Comment, "// comment"),
			"\n",
			html(Tags.Comment, "/*a"),
			"\n",
			html(Tags.Comment, "b*/"),
			"\n",
			html(Tags.Comment, "/*c*/"),
			"\n",
			html(Tags.Keyword, "var"),
			" ",
			html(Tags.Identifier, "v"),
			" = []",
			html(Tags.Identifier, "any"),
			"{",
			html(Tags.LangValue, "true"),
			", ",
			html(Tags.Number, "1"),
			", ",
			html(Tags.String, "'H'"),
			"}",
			"\n",
		],
	);
});
