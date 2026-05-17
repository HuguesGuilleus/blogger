import { walk, type WalkOptions } from "@std/fs";
import { dirname, join } from "@std/path/posix";

export async function run<S>(config: Config<S>) {
	await Promise.all(config.parsers.map((p) => p(config.state, config.input)));
	config.render(config.state, config.output);
}

export type Config<S> = {
	state: S;

	input: InputConfig;
	output: Output;

	parsers: ((state: S, input: InputConfig) => void | Promise<void>)[];
	render: (state: S, output: Output) => Promise<void>;
};

/**
 * I/O interface to access file and write the output.
 * Use of `/` as separator.
 * The directory are ignored in input and auto created in output operations.
 */
export type InputConfig = {
	/** Sorted regulard file paths. */
	index: string[];
	/**
	 * Read full file.
	 * @param path The path of the file. Do not start with a slash.
	 */
	readFile(path: string): Promise<Uint8Array>;
	/**
	 * Read full file as UTF-8 text.
	 * @param path The path of the file. Do not start with a slash.
	 */
	readTextFile(path: string): Promise<string>;
};

export function ExcludeConfigInput(
	config: InputConfig,
	exclude: string | RegExp,
): InputConfig {
	return {
		index: config.index.filter((path) => !path.match(exclude)),
		readFile: (path) => config.readFile(path),
		readTextFile: (path) => config.readTextFile(path),
	};
}

/**
 * A OS file system read only {@linkcode Config}.
 * @param basePath The base path to read.
 * @param options Options to walk inside basePath directories.
 * Field `includeDirs` is always `false`.
 * By default, ignore file that begin by a dot.
 * @returns The new {@linkcode InputConfig} object.
 */
export async function osConfigRead(
	basePath: string = ".",
	options?: WalkOptions,
): Promise<InputConfig> {
	const basePathRegexp = new RegExp("^" + RegExp.escape(basePath));
	const index = (await Array.fromAsync(
		walk(basePath, {
			match: [/^[^.][^/]*(\/[^.][^/]*)*$/],
			...options,
			includeDirs: false,
		}),
		(entry) => join("/", entry.path.replace(basePathRegexp, "")),
	)).sort();

	return {
		index,
		readFile: (p) => Deno.readFile(join(basePath, p)),
		readTextFile: (p) => Deno.readTextFile(join(basePath, p)),
	};
}

/** Saved generated file.
 * @param path The generated file path. Do no stard by a '/'.
 * @param data The data encoded as UTF-8 text or bytes.
 */
export type Output = (path: string, data: string | Uint8Array) => Promise<void>;

/** A output that do nothing. */
export function discardOutput(
	_1: string,
	_2: string | Uint8Array,
): Promise<void> {
	return Promise.resolve();
}

/**
 * A OS file system {@linkcode Output}.
 * @param outPath The output directory. It will be remove at init.
 */
export async function osOutput(
	outPath: string,
): Promise<Output> {
	try {
		await Deno.remove(outPath, { recursive: true });
	} catch (err) {
		if (!(err instanceof Deno.errors.NotFound)) {
			throw err;
		}
	}

	const existingOutDir = new Set();
	return async (path: string, data: string | Uint8Array) => {
		path = join(outPath, path);
		const dir = dirname(path);
		if (!existingOutDir.has(dir)) {
			await Deno.mkdir(dir, { recursive: true });
			existingOutDir.add(dir);
		}

		if (typeof data === "string") {
			await Deno.writeTextFile(path, data);
		} else {
			await Deno.writeFile(path, data);
		}
	};
}
