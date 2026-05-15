import { walk, type WalkOptions } from "@std/fs";
import { dirname, join } from "@std/path/posix";

/**
 * I/O interface to access file and write the output.
 * Use of `/` as separator.
 * The directory are ignored in input and auto created in output operations.
 */
export type Config = {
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
} & Output;

/** Saved generated file. */
export type Output = {
	/** Index of output file paths.  */
	output_index(): string[];
	/**
	 * Save a generated file.
	 * @param path The generated file path. Do no stard by a '/'.
	 * @param data The data encoded as UTF-8 text or bytes.
	 */
	output(path: string, data: string | Uint8Array): Promise<void>;
};

export function ConfigFilterInput(config: Config, exclude: RegExp): Config {
	return {
		index: config.index.filter((path) => !exclude.test(path)),
		readFile: (path) => config.readFile(path),
		readTextFile: (path) => config.readTextFile(path),
		output_index: () => config.output_index(),
		output: (path, data) => config.output(path, data),
	};
}

/**
 * Create a input and output {@linkcode Config} from OS file system.
 * @param basePath The base path to read.
 * @param outPath The output directory
 * @returns The new Config object.
 */
export async function osConfig(
	basePath?: string,
	outPath: string = "public/",
): Promise<Config> {
	const output = await osOutput(outPath);
	const config = await osConfigRead(basePath);
	return Object.assign(config, output);
}

/**
 * A OS file system read only {@linkcode Config}.
 * @param basePath The base path to read.
 * @param options Options to walk inside basePath directories.
 * Field `includeDirs` is always `false`.
 * By default, ignore file that begin by a dot.
 * @returns The output does nothing.
 */
export async function osConfigRead(
	basePath: string = ".",
	options?: WalkOptions,
): Promise<Config> {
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
		...nopOutput(),
	};
}

/** A output that do nothing. */
export function nopOutput(): Output {
	const index = new Set<string>();
	return {
		output(path: string, _: string | Uint8Array): Promise<void> {
			index.add(path);
			return Promise.resolve();
		},
		output_index() {
			return Array.from(index).sort();
		},
	};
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
	const index = new Set<string>();
	return {
		async output(path: string, data: string | Uint8Array) {
			index.add(path);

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
		},
		output_index() {
			return Array.from(index).sort();
		},
	};
}
