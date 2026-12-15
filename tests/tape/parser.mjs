'use strict';

import { test } from 'tape';
import { ProgramBuilder, parse } from '@noresources/command';

function createProgram (postprocess) {
	const builder = new ProgramBuilder;
	builder.name('test')
		.positional ({
			'property': 'one',
			'parameter': {
				'type': 'string',
				'hint': 'first-argument'
			}
		}).positional ({
			'property': 'second',
			'required': false,
			'parameter': {
				'type': 'string',
				'hint': 'second-argument'
			}
		});
	if (typeof postprocess === 'function') {
		postprocess(builder);
	}
	return builder.program;
}

test ('Execution result', async function (t) {
	const cases = [{
		'arguments': ['one'],
		'exitCode': 0
	}, {
		'arguments': ['un', 'two'],
		'exitCode': 0
	}, {
		'arguments': ['foo', 'deux'],
		'exitCode': 2
	}];
	
	const program = createProgram( function (builder) {
		builder.handler (function (input) {
			const s = input.arguments.second;
			if (s === 'deux') {
				return 2;
			}
			return 0;
		});
	});
	
	t.equal (typeof program.handler, 'function', 'Program handler set');
	
	for (const test of cases) {
		const exitCode = await parse (program, test.arguments, {
			'from': 'user'
		});
		t.equal (exitCode, test.exitCode, 'parse() returns handler return value');
	}
	
	t.end();
});

test ('CommandLineParsingError', async function (t) {
	const program = createProgram();
	try {
		await parse (program, [], {
			'from': 'user'
		});
		t.fail('Did not throw');
	} catch (error) {
		t.equal(error.constructor.name, 'CommandLineParsingError', 'Trhows a CommandLineParsingError');
	}
	
	t.end();
});

