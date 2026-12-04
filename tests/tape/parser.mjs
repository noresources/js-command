'use strict';

import { test } from 'tape';
import Module from '../../src/parser.mjs';

test ('create', async function (t) {
	for (const name of ['commander']) {
		const packageName = '@noresources/command/' + name;
		const parser = await Module.createParser(packageName);
		t.equal (typeof parser, 'function', packageName + ' as a parse function');
	}
	t.end ();
});