import type { HTML } from "../../html.ts";
import { langGO } from "./go.ts";

/** Split each line */
export function* langTXT(data: string): Generator<string | HTML> {
	for (const line of data.split(/(\r?\n)/)) {
		yield line.endsWith("\n") ? "\n" : line;
	}
}

export function* lang(name: string, data: string): Generator<string | HTML> {
	if (name.endsWith(".go")) yield* langGO(data);
	else yield* langTXT(data);
}
