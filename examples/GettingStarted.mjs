'use string';

import {
	ProgramBuilder,
	parse
}  from '../index.mjs';


// Main command handler
function main (input) {
	// If option.property is not user-defined,
	// The first long option nmae will be used as property name for the option.
	if (input.options.verbose) {
		console.log ('This is the main program handler.');
	}
	
	console.log (input.options.messagePrefix, input.arguments[0]);
	if (input.arguments.notMandatory) {
		console.log ('', input.arguments.notMandatory);
	}
	// The last set of arguments does not have property.
	// This is a yay to get it.
	const array = Array.from (input.arguments);
	if (array.length <= 2) {
		return;
	}
	array.splice (0, 2);
	console.log ('', '', array.join(' - '));
	
}

function addition (input) {
	let value = input.options.initial;
	const operands = [value];
	
	// verbose is an option from main program
	if (input.options.verbose) {
		console.log ('This command demonstrates the use of input.arguments iterator.');
	}
		
	// Use Input.arguments as an array
	for (let a of input.arguments) {
		if (input.options.roundOperands) {
			a = Math.round(a);
		}

		if (Array.isArray (input.options.exclude)) {
			if (input.options.exclude.includes(a)) {
				console.warn ('Skipping', a, 'value. Not allowed.');
				continue;
			}
		}
		
		value += a;
		operands.push (a);
	}
	
	console.log (operands.join(' + '),  '=', value);
}

function addCommandNameToContext (input, context) {
	const name = this.name || 'anonymous';
	if (!context.has(name)) {
		context.set (name, this);
	}
}

function dump (input, context) {
	console.log('Commands');
	input.commands.forEach (c => {
		let text = c.name;
		if (input.options.verbose && c.documentation) {
			text += ': ' + c.documentation.toString();
		}
			
		console.log ('•', text);
	});
	
	console.log ('Options');
	for (const [name, value] of Object.entries(input.options) ) {
		console.log('-', name, typeof value, value);
	}
	
	console.log ('Arguments');
	for (const a of input.arguments) {
		console.log ('+', typeof a, a);
	}
	
	for (const [name, value] of context.entries()) {
		console.log ('User-defined',  name, value);
	}
}

// 1. Describe the program
const builder = new ProgramBuilder;

builder.name('getting-started')
	.version ('o.1.0')
	.option ({
		'type': 'switch',
		// Basic boolean switch option
		'names': ['v', 'verbose'],
		'documentation': 'Display more stuff.'
	}).option({
		// Single value option
		'type': 'value',
		'names': ['m', 'prefix'],
		// User defined option map property name (see main function)
		'property': 'messagePrefix',
		'default': 'Hello',
		'parameter': {
			'type': 'string',
			'minLength': 3
		}
	}).positional ({
		'documentation': 'Something',
		'parameter': {
			'type': 'string',
			'minLength': 4,
			'maxLength': 16
		}
	}).positional ({
		'property': 'notMandatory',
		'required': false,
		'documentation': 'an optional argument',
		'parameter': {
			'type': 'string',
			'hint': 'additional-text'
		}
	}).positional ({
		'documentation': 'Even more optional',
		'parameters': 'string'
	})
	.handler (main) // The main program handler
	.command ({
		'names': ['addition', 'add'], // First name is the main name, others are aliases
		// Options can also be declared here
		'options': [{
			'type': 'switch',
			'names': ['r', 'round'],
			// This name will be used in Input.options object instead of "round" from names.
			'property': 'roundOperands',
			'documentation': 'Round input numbers before adding'
		}, {
			'type': 'variadic',
			'names': ['exclude', 'x'],
			'documentation': 'Excludes those number from allowed input values.',
			'parameters': 'number' // A short way to define parameter constraints
		}]
	}).option ({
		'type': 'value',
		'names': ['initial'],
		'documentation': 'Initial value',
		// "parameter" is singular for single value option and plural for variadic (see above)
		'parameter': 'integer',
		'default': 1
	}).positional ({
		'type': 'variadic',
		'parameters': 'number',
		'documentation': 'All the values to add to initial value.'
	}).handler(addition);
'foo';

// Applies to ALL commands
builder.middlewares([addCommandNameToContext]);
	
builder.command ({
	'names': ['foo'],
	'documentation': 'The first level of a command subtree',
	'handler': dump
}).command ({
	'names': ['bar'],
	'middlewares': [addCommandNameToContext], // Called in bar and baz handlers"
	'handler': dump
}).command ({
	'names': ['baz'],
	'documentation': 'The leaf of the command subtree',
	'handler': dump
}).middlewares([addCommandNameToContext]); // only for baz
	
// 2. Export to Commander.js
parse (builder.program).catch (error => {
	if (error.constructor.name == 'CommandLineParsingError') {
		console.error ('Invalid command line', error.message);
		process.exit (error.code);
		return;
	}
	throw error;
});

// 3. Run
// node GettingStarted.mjs "dear coder"
// node GettingStarted.mjs --verbose 'dear coder !'
