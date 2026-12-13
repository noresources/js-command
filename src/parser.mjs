'use strict';

import {merge} from '@noresources/core';

/**
 * @description Enumerates the possible sources for
 * the command line arguments passed to a parser
 * function.
 *
 * @property {string} NODE
 * @description The arguments originate from the
 * Node.js process (process.argv).
 *
 * @property {string} ELECTRON
 * @description The arguments originate from the
 * Electron environment.
 *
 * @property {string} USER
 * @description The arguments are a user-defined
 * array, assumed to be pre-cleaned.
 */
export const ARGUMENT_SOURCE = {
	'NODE': 'node',
	'ELECTRON': 'electron',
	'USER': 'user'
};

/**
 * @description Standard signature definition for a
 * command parser function. This function is used
 * for type hinting and reference.
 *
 * @typedef {object} ParserFunctionSignature
 * @property {object} descriptor - Command descriptor.
 * @property {Array} argv - The command line arguments.
 * @property {object} options - Parser runtime options.
 * @property {ARGUMENT_SOURCE} [options.from] - The
 * source of the argv arguments.
 */

/**
 * @async
 * @description Creates and returns a specific parser
 * function based on the provided package name.
 *
 * The created parser function is then exported
 * and used to parse command line arguments.
 *
 * @param {string} packageName - The name of the
 * parser implementation package to load.
 * @returns {Promise<ParserFunctionSignature>}
 * @description A promise that resolves with the
 * fully configured parser function.
 * @throws {Error} If the package does not exist or
 * if the package does not export a callable parser.
 */
export async function createParser (packageName) {
	const excludes = ['@noresources/command'];
	if (excludes.includes(packageName)) {
		throw new Error (packageName + ' is not a valid package name');
	}
	try {
		const module = await import(packageName);
		const parser = module.parse || module.default;
		if (typeof parser !== 'function') {
			throw new Error ('Module does not contain a parser function');
		}
		return parser;
		
	} catch (error) {
		let name = packageName;
		const prefix = '@noresources/command/';
		if (packageName.startsWith(prefix)) {
			name = name.substring(prefix.length);
		}
		throw new Error ('Could not create ' + name + ' parser. ' + error.message, {
			'cause': error
		});
	}
}

/**
 * @async
 * @description Executes the command parsing logic.
 * This function locates and calls the correct parser
 * function based on options and executes it with
 * the provided descriptors and arguments.
 *
 * @param {object} descriptor - The command descriptor
 * @param {Array} argv - The raw command line arguments.
 * @param {object} [options] - Runtime configuration options.
* @property {ARGUMENT_SOURCE} [options.from] - The
* source of the argv arguments.
 * @param {string} [options.parserPackageName] -
 * Specifies the exact parser package to use.
 * @returns {Promise<void>}
 * @description A promise that resolves when the
 * parser successfully executes its duties.
 * @throws {Error} If no suitable parser could be located
 * or instantiated.
 *  * @throws {CommandLineParsingError} if {args} does not satisfy command definition validation rules.
 */
export async function parse (descriptor, argv, options) {
	options = merge ({
		
	}, options);
	const packageNames = (options.parserPackageName)
		? [ options.parserPackageName ]
		: [ '@noresources/command/commander' ];
	
	let parser;
	for (const packageName of packageNames) {
		try {
			parser = await createParser(packageName);
		} catch (error) {
			;
		}
	}
	
	if (typeof parser !== 'function') {
		const message = (packageNames.length == 1)
			? 'Could not create parser of type ' + packageNames[0]
			: 'Could not create any of parser types ' + packageNames.join(', ');
		
		throw new Error (message);
	}
	
	delete options.parserPackageName;
	
	return parser.apply(this, Array.from (arguments));
}

export default {
	ARGUMENT_SOURCE,
	createParser,
	parse
};