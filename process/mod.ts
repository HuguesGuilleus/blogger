import { type Config, ConfigFilterInput } from "../config.ts";

import Process from "./Process.ts";
import ProcessCopy from "./copy.ts";
import ProcessCSV from "./ProcessCSV.ts";
import ProcessGist from "./ProcessGist.ts";
import ProcessIndex from "./ProcessIndex.ts";
import ProcessMD, { RenderMarkdown } from "./ProcessMD.ts";
import ProcessPageJSON from "./ProcessPageJSON.ts";
import ProcessTXT from "./ProcessTXT.ts";

export {
	Process,
	ProcessCopy,
	ProcessCSV,
	ProcessGist,
	ProcessIndex,
	ProcessMD,
	ProcessPageJSON,
	ProcessTXT,
	RenderMarkdown,
};

/** Run the common processors:
 * {@linkcode ProcessCSV},
 * {@linkcode ProcessGist},
 * {@linkcode ProcessMD},
 * {@linkcode ProcessTXT},
 * and at end {@linkcode ProcessIndex}
 *
 * Because {@linkcode ProcessPageJSON} is hight customisable, this function doesn't run it.
 */
export async function Run(config: Config) {
	await ProcessGist.processAll(config);

	const withoutGist = ConfigFilterInput(config, /.gist\//);
	await ProcessCSV.processAll(withoutGist);
	await ProcessMD.processAll(withoutGist);
	await ProcessTXT.processAll(withoutGist);

	// await ProcessPageJSON.processAll(withoutGist);
	await ProcessIndex.processAll(config);
}
