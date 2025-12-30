#!/usr/bin/env -S deno run --allow-read=. --allow-write=front.json --allow-env --unstable-bundle

async function bundle(path: string) {
	console.log(path, "...");
	const result = await Deno.bundle({
		entrypoints: [path],
		platform: "browser",
		minify: true,
		write: false,
	});
	const out = result.outputFiles?.[0].text().trim();
	for (const e of [...result.errors, ...result.warnings]) {
		console.error(e);
	}
	if (!out) throw new Error("build fail");
	return out;
}

await Deno.writeTextFile(
	"front.json",
	JSON.stringify(
		{
			JS_TOC: await bundle("toc.js"),
			JS_SEARCH: await bundle("search.js"),
			STYLE: await bundle("style.css"),
		},
		null,
		"\t",
	),
);
