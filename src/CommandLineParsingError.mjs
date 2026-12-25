'use strict';

/**
 * CommandLineParsingError - Represents an error when command line arguments fail to parse correctly.
 *
 * @property {number} code - Error / Exit code
 */
export class CommandLineParsingError extends Error {
	/**
	 * @param {string} message - Error message
	 * @param {object} options - Error options. Inherits all Error class options.
	 * @param {number} [options.code=1] - Error / Exit code
	 */
	constructor (message, options) {
		super (message, options);
		this.name = this.constructor.name;
		this._code = 1;
		if (typeof options === 'object' && options && Number.isInteger(options.code)) {
			this._code = options.code
		}
	}
	
	/**
	 * @returns {number} Error / Exit code
	 */
	get code () {
		return this._code
	}
}

export default CommandLineParsingError;