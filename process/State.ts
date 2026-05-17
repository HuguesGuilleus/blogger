import type { Output } from "../config.ts";
import GenIndex from "./GenIndex.ts";

export type State = {
	/**
	 * Already generated data.
	 */
	blobs: Map<string, string | Uint8Array>;
	/** Need an index to finish the generation */
	waiting: Map<string, (state: State) => string>;
	/**
	 * Sorted index of all HTML files.
	 * It filled at preparation.
	 * The `.../index.html` file path are set to `.../`
	 */
	index: string[];
};

export function newState(): State {
	return {
		blobs: new Map(),
		waiting: new Map(),
		index: [],
	};
}

export async function renderState(state: State, output: Output) {
	state.index = [
		...state.blobs.keys(),
		...state.waiting.keys(),
	]
		.filter((p) => p.endsWith(".html"))
		.map((p) => p.match(/(^|\/)index\.html$/) ? p.slice(0, -10) : p)
		.sort();

	for (const [path, data] of state.blobs) {
		await output(path, data);
	}
	for (const [path, f] of state.waiting) {
		await output(path, f(state));
	}
	GenIndex.processAll(state, output);
}
