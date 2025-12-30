import type { Config } from "../config.ts";

/**
 * Copy all files from `config` who match any `includes` RegExps.
 * @param config
 * @param includes
 */
export default async function ProcessCopy(
	config: Config,
	...includes: RegExp[]
): Promise<void> {
	for (const p of config.index) {
		if (includes.every((include) => !include.test(p))) continue;
		config.output(p, await config.readFile(p));
	}
}
