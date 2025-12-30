import type { Config } from "../config.ts";

import Process from "./Process.ts";
import ProcessCopy from "./copy.ts";
import ProcessGist from "./ProcessGist.ts";
import ProcessIndex from "./ProcessIndex.ts";
import ProcessPageJSON from "./ProcessPageJSON.ts";
import ProcessMD, { RenderMarkdown } from "./ProcessMD.ts";
import ProcessTXT from "./ProcessTXT.ts";

export const process = {
	Process,
	ProcessCopy,
	ProcessGist,
	ProcessIndex,
	ProcessMD,
	ProcessPageJSON,
	ProcessTXT,
	RenderMarkdown,

	/** Call common processors. */
	async ProcesAll(config: Config) {
		await ProcessGist.processAll(config);
		await ProcessMD.processAll(config);
		await ProcessPageJSON.processAll(config);
		await ProcessTXT.processAll(config);

		await ProcessIndex.processAll(config);
	},
};
