'use strict';
import {test} from 'tape';
import * as path from 'path';
import * as fs from 'fs';

const __filename = URL.parse (import.meta.url).pathname;
const indexes = [
	'./index.mjs',
	'./src/commander/index.mjs',
	'./src/fs/index.mjs',
	'./src/lib/options/index.mjs' ];

test('Loading indexes', async function (t) {
	
	for (const index of indexes) {
		const filename = path.join(
			path.dirname (__filename),
			'../..',
			index
		);
		t.true (fs.existsSync(filename), index + ' exists');
		
		const promises = [];
		t.doesNotThrow (async function () {
			const m = import (filename);
			promises.push (m);
			await m;
		});
		
		const modules = await Promise.all (promises);
		modules.forEach(m => {
			t.true (typeof m.default !== 'undefined');
		});
		
	}
	
	t.end();
} );