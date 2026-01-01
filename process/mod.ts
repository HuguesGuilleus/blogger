import type { Config } from "../config.ts";

import Process from "./Process.ts";
import ProcessCopy from "./copy.ts";
import ProcessGist from "./ProcessGist.ts";
import ProcessIndex from "./ProcessIndex.ts";
import ProcessPageJSON from "./ProcessPageJSON.ts";
import ProcessMD, { RenderMarkdown } from "./ProcessMD.ts";
import ProcessTXT from "./ProcessTXT.ts";

export {
	Process,
	ProcessCopy,
	ProcessGist,
	ProcessIndex,
	ProcessMD,
	ProcessPageJSON,
	ProcessTXT,
	RenderMarkdown,
};

/** Run the common processors:
 * {@linkcode ProcessGist},
 * {@linkcode ProcessMD},
 * {@linkcode ProcessTXT},
 * and at end {@linkcode ProcessIndex}
 *
 * Because {@linkcode ProcessPageJSON} is hight customisable, this function doesn't run it.
 */
export async function Run(config: Config) {
	await ProcessGist.processAll(config);
	await ProcessMD.processAll(config);
	await ProcessTXT.processAll(config);

	await ProcessIndex.processAll(config);
}
