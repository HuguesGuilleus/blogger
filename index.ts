#!/usr/bin/env -S deno run --allow-read --allow-write=public --allow-env --unstable-bundle --unstable-raw-imports index.ts

import { type Config, type HTML, html, osConfig, process } from "blogger";

export default async function make(config: Config) {
	(class extends process.ProcessPageJSON {
		static override actions(config: Config, path: string) {
			let art = 0;
			return Object.assign(super.actions(config, path), {
				art(opt: string, content: HTML[]) {
					return html("p", html("b", `Article ${++art}.`), " ", opt, content);
				},
			});
		}
	}).processAll(config);

	await process.ProcessCopy(config, /\.txt$/);
	await process.Run(config);
}

if (import.meta.main) {
	const config = await osConfig("example/");
	await make(config);
	await make(config);
	console.table(config.output_index());
}
