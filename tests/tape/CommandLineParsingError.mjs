'use  strict';

import { CommandLineParsingError } from '@noresources/command';
import { test } from 'tape';

test ('Default constructor', function (t) {
	const e = new CommandLineParsingError;
	t.equal (e.name, CommandLineParsingError.name, 'Name');
	t.equal (e.code, 1, 'Default error code');
	t.end();
});

test ('Constructor with custom message', function (t) {
	const e = new CommandLineParsingError('Custom error message');
	t.equal (e.message, 'Custom error message', 'Message');
	t.equal (e.code, 1, 'Default error code used with custom message');
	t.end();
});

test ('Constructor with options and valid integer code', function (t) {
	const e = new CommandLineParsingError('Custom message', { 'code': 2 });
	t.equal (e.message, 'Custom message', 'Message preserved');
	t.equal (e.code, 2, 'Custom error code from options');
	t.end();
});

test ('Constructor with options but non-integer code', function (t) {
	const e = new CommandLineParsingError('Custom message', { 'code': 'invalid' });
	t.equal (e.message, 'Custom message', 'Message preserved');
	t.equal (e.code, 1, 'Default error code used for non-integer code');
	t.end();
});

test ('Constructor with valid integer code as second argument', function (t) {
	const e = new CommandLineParsingError('Custom message', 2);
	t.equal (e.message, 'Custom message', 'Message preserved');
	t.equal (e.code, 1, 'Default error code used for non-object options');
	t.end();
});

test ('Constructor with null options', function (t) {
	const e = new CommandLineParsingError('Custom message', null);
	t.equal (e.message, 'Custom message', 'Message preserved');
	t.equal (e.code, 1, 'Default error code used for null options');
	t.end();
});
