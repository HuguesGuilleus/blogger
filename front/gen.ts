#!/usr/bin/env -S deno run --allow-read=. --allow-write=front.json --unstable-bundle --unstable-raw-imports

async function bundle(mime: string, path: string) {
	const file = await import(path, { with: { type: "text" } });
	const result = await Deno.bundle({
		entrypoints: [`data:${mime};base64,${btoa(file.default)}`],
		platform: "browser",
		minify: true,
		write: false,
	});
	const out = result.outputFiles?.[0].text().trim();
	for (const e of [...result.errors, ...result.warnings]) {
		console.error(path, "->", e);
	}
	if (!out) throw new Error("bundle fail for: " + path);
	return out;
}

const data = {
	JS_TOC: await bundle("text/javascript", "./toc.js"),
	JS_SEARCH: await bundle("text/javascript", "./search.js"),
	STYLE: await bundle("text/css", "./style.css"),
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
