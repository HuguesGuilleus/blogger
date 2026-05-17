import type { InputConfig } from "../config.ts";
import type { State } from "./State.ts";

export default function GenCopy(
	...includes: RegExp[]
): (state: State, config: InputConfig) => Promise<void> {
	return async (state: State, config: InputConfig) => {
		for (const p of config.index) {
			if (includes.every((include) => !include.test(p))) continue;
			state.blobs.set(p, await config.readFile(p));
		}
	};
}
