import { ExcludeConfigInput, type InputConfig } from "../config.ts";
import GenCopy from "./GenCopy.ts";
import GenIndex from "./GenIndex.ts";
import GenKata from "./GenKata.ts";
import Process from "./Process.ts";
import ProcessCSV from "./ProcessCSV.ts";
import ProcessMD, { RenderMarkdown } from "./ProcessMD.ts";
import ProcessPageJSON from "./ProcessPageJSON.ts";
import ProcessTXT from "./ProcessTXT.ts";
import { newState, renderState, type State } from "./State.ts";

export {
	GenCopy,
	GenIndex,
	GenKata,
	newState,
	Process,
	ProcessCSV,
	ProcessMD,
	ProcessPageJSON,
	ProcessTXT,
	RenderMarkdown,
	renderState,
	type State,
};

export const ALL_PROCESS: ((s: State, c: InputConfig) => Promise<void>)[] = [
	(s, c) => GenCopy(/\.(png|jpe?g|webp)$/)(s, ExcludeConfigInput(c, ".kata/")),
	(s, c) => GenKata.processAll(s, c),
	(s, c) => ProcessCSV.processAll(s, ExcludeConfigInput(c, ".kata/")),
	(s, c) => ProcessMD.processAll(s, ExcludeConfigInput(c, ".kata/")),
	(s, c) => ProcessPageJSON.processAll(s, ExcludeConfigInput(c, ".kata/")),
	(s, c) => ProcessTXT.processAll(s, ExcludeConfigInput(c, ".kata/")),
];
Object.freeze(ALL_PROCESS);
