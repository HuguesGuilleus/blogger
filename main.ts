#!/usr/bin/env -S deno run --allow-read --allow-write=public --allow-env --unstable-bundle --unstable-raw-imports main.ts

import { osConfigRead, osOutput, run } from "./config.ts";
import { ALL_PROCESS, newState, renderState } from "./process/mod.ts";

await run({
	state: newState(),
	input: await osConfigRead("example"),
	output: await osOutput("public"),
	parsers: ALL_PROCESS,
	render: renderState,
});
