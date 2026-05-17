#!/usr/bin/env -S deno run --allow-read=. --allow-write=front.json --unstable-bundle --unstable-raw-imports

import JS_TOC_RAW from "./toc.js" with { type: "text" };
import JS_SEARCH_RAW from "./search.js" with { type: "text" };
import STYLE_RAW from "./style.css" with { type: "text" };

async function bundle(mime: string, file: string) {
	const result = await Deno.bundle({
		entrypoints: [`data:${mime};base64,${btoa(file)}`],
		platform: "browser",
		minify: true,
		write: false,
	});
	const out = result.outputFiles?.[0].text().trim();
	for (const e of [...result.errors, ...result.warnings]) {
		console.error("->", e);
	}
	if (!out) throw new Error("bundle fail for: ");
	return out;
}

const data = {
	JS_TOC: await bundle("text/javascript", JS_TOC_RAW),
	JS_SEARCH: await bundle("text/javascript", JS_SEARCH_RAW),
	STYLE: await bundle("text/css", STYLE_RAW),
};

await Deno.writeTextFile(
	"front.json",
	JSON.stringify(data, null, "\t"),
);

const size = {} as Record<string, number>;
for (const [key, { length }] of Object.entries(data)) {
	size[key] = length;
}
console.table(size);
