'use strict';

import { test } from 'tape';
import { merge } from '@noresources/core';
import Module from '../../src/Options.mjs';
import { IntegerParameter } from '@noresources/command';

/**
* Testing options constructions with default values.
* The "properties" property in test elements defines to properties of the class instance to check.
*/
test ('createOption with default options', function (t) {
	const optionDefinitions = [{
		'type': Module.OPTION_TYPE.SWITCH,
		'class': Module.SwitchOption
	}, {
		'type': Module.OPTION_TYPE.COUNTER,
		'class': Module.CounterOption,
		'properties': {
			'initial': 0
		}
	}, {
		'type': Module.OPTION_TYPE.VALUE,
		'class': Module.ValueOption,
		'properties': {
			'parameter': undefined
		}
	}, {
		'type': Module.OPTION_TYPE.VARIADIC,
		'class': Module.VariadicOption,
		'properties': {
			'parameters': undefined,
			'min': 0,
			'max': undefined
		}
	}];

	for (const definition of optionDefinitions) {
		const option = Module.createOption (definition.type);
		t.true (option instanceof definition.class, definition.type + ' gives a ' + definition.class.name);
		for (const [property, value] of Object.entries (definition.properties || {})) {
			const f = (typeof value == 'object') ? 'same' : 'equal';
			t[f] (option[property], value, definition.class.name + '.' + property + ' = ' + value);
		}
	}

	t.end ();
});

/**
* Verify that Option class constructor is called and initialize the class instance properties the same way in all sub classes
*/
test ('Base class constructor', function (t) {
	['switch', 'counter', 'value', 'variadic']
		.forEach (type => {
			const option = Module.createOption({
				type,
				'names': ['o', 'option'],
				'property': 'theOption',
				'documentation': 'This is something useful'
			});
			t.equal (option.type, type, type + ' type');
			t.equal(option.names.length, 2, type + ' name count');
			t.same (option.names, ['o', 'option'], type + ' names');
			t.equal (typeof option.documentation, 'object', type + ' documentation object');
			t.equal (option._documentation.toString(), 'This is something useful', type + ' documentation');
			t.equal (option.property, 'theOption', type + ' property');
		});
	t.end ();

});

/**
* Check the value of the Option.property instance property depending on presence of a user-defined property value and types of noption names
*/
test ('Property', function(t) {
	const testCases = [
		{
			'label': 'user-defined property',
			'names': ['-p', '--whatever'],
			'property': 'theRealName',
			'expected': 'theRealName'
		}, {
			'label': 'Long option as-is',
			'names': ['f', 'file'],
			'expected': 'file'
		}, {
			'label': 'Long option camel cased',
			'names': ['F', 'file-name'],
			'expected': 'fileName'
		}, {
			'label': 'Short option (never touched)',
			'names': ['S'],
			'expected': 'S'
		}
	];

	const optionClasses = [Module.SwitchOption, Module.CounterOption, Module.ValueOption, Module.VariadicOption];
	testCases.forEach(testCase => {
		const randomIndex = Math.floor(Math.random() * 1000) % optionClasses.length;
		const OptionClass = optionClasses[randomIndex];
		const option = new OptionClass(testCase);
		t.equal (option.property, testCase.expected, testCase.label + ' (' + OptionClass.constructor.name + ')');
	});

	t.end ();
});

test ('createOption - Auto detect type', function(t) {

	const testCases = [{
		'options': {},
		'class': Module.SwitchOption
	}, {
		'options': {
			'parameter': 'integer'
		},
		'class': Module.ValueOption
	},{
		'options': {
			'parameters': 'enumeration'
		},
		'class': Module.VariadicOption
	}, {
		'options': {
			'default': 'Paf !'
		},
		'class': Module.ValueOption
	}, {
		'options': {
			'initial': 12
		},
		'class': Module.CounterOption
	}, {
		'options': {
			'parameters': 'string',
			'default': 'Variadic or Value ?!'
		},
		'throws': true
	}, {
		'options': {
			'parameters': 'enumeration',
			'min': 2
		},
		'class': Module.VariadicOption
	}];

	testCases.forEach(testCase => {
		const options = merge ({
			'names': ['n', 'name']
		}, testCase.options);

		if (testCase.throws) {
			t.throws( function() {
				Module.createOption(options);
			});
			return;
		}

		t.doesNotThrow (function () {
			const option = Module.createOption(options);
			t.equal (option.constructor.name, testCase.class.name, 'Created class name');
		}, 'createOption called with ' + Object.keys(testCase.options).join(', '));
	});

	t.end();
});

/**
* Test Gap Coverage: CounterOption constructor with invalid initial value should throw
*/
test ('CounterOption - invalid initial value throws', function(t) {
	const invalidCases = [
		{ 'input': null,
			'label': 'null initial' },
		{ 'input': 'string',
			'label': 'string initial' },
		{ 'input': {},
			'label': 'object initial' }
	];

	invalidCases.forEach(testCase => {
		t.throws(() => {
			new Module.CounterOption({ 'names': ['-c'],
				'initial': testCase.input });
		}, testCase.label + ' throws CoercionError');
	});

	t.end();
});

/**
* Test Gap Coverage: CounterOption.parse with non-integer value should throw
*/
test ('CounterOption - parse non-integer throws', function(t) {
	const counter = Module.createOption({
		'type': 'counter',
		'names': ['-c']
	});

	t.throws(() => {
		counter.parse('abc');
	}, 'parse("abc") throws CoercionError');

	t.throws(() => {
		counter.parse('3.14');
	}, 'parse("3.14") throws CoercionError');

	t.doesNotThrow(() => {
		const result = counter.parse('5');
		t.equal(result, 5);
	});

	t.end();
});

/**
* Test Gap Coverage: SwitchOption.parse should return boolean based on value truthiness
*/
test ('SwitchOption - parse returns boolean', function(t) {
	const switchOption = Module.createOption({
		'type': 'switch',
		'names': ['-v']
	});

	t.equal(switchOption.parse(true), true, 'parse(true) returns true');
	t.equal(switchOption.parse(false), false, 'parse(false) returns false');
	t.equal(switchOption.parse('anything'), true, 'parse("anything") returns true (truthy)');
	t.equal(switchOption.parse(null), false, 'parse(null) returns false (falsy)');

	t.end();
});

/**
* Test Gap Coverage: ValueOption constructor with invalid parameter should throw
*/
test ('ValueOption - invalid parameter throws', function(t) {
	const invalidCases = [
		{ 'input': {},
			'label': 'empty object parameter' },
		{ 'input': 'string',
			'label': 'string parameter' },
		{ 'input': 123,
			'label': 'number parameter' }
	];

	invalidCases.forEach(testCase => {
		t.throws(() => {
			new Module.ValueOption({ 'names': ['-p'],
				'parameter': testCase.input });
		}, testCase.label + ' throws assertion error');
	});

	t.end();
});

/**
* Test Gap Coverage: VariadicOption constructor with invalid min value should throw
*/
test ('VariadicOption - invalid min value throws', function(t) {
	const invalidCases = [
		{ 'input': null,
			'label': 'null min' },
		{ 'input': -1,
			'label': 'negative min' },
		{ 'input': 'string',
			'label': 'string min' }
	];

	invalidCases.forEach(testCase => {
		t.throws(() => {
			new Module.VariadicOption({ 'names': ['-v'],
				'min': testCase.input });
		}, testCase.label + ' throws assertion error');
	});

	t.end();
});

/**
* Test Gap Coverage: createOption with invalid type string should throw
*/
test ('createOption - invalid type throws', function(t) {
	const options = { 'names': ['-x'] };

	t.throws(() => {
		Module.createOption({ 'type': 'invalid-type',
			...options });
	}, 'invalid-type throws error');

	t.throws(() => {
		Module.createOption('nonexistent');
	}, 'string "nonexistent" throws error');

	t.end();
});

/**
* Test Gap Coverage: ValueOption.parse with invalid value should throw via parameter validation
*/
test ('ValueOption - parse invalid value throws', function(t) {
	// Create a ValueOption with an integer-parameterized constraint
	const valueOption = Module.createOption({
		'type': 'value',
		'names': ['-n'],
		'parameter': { 'type': 'integer' }
	});

	t.throws(() => {
		valueOption.parse('not-an-int');
	}, 'ValueOption with integer parameter - parse("not-an-int") throws');

	t.doesNotThrow(() => {
		const result = valueOption.parse(42);
		t.equal(result, 42);
	});

	t.end();
});

/**
* Test Gap Coverage: VariadicOption.parse with invalid values should throw via parameter validation
*/
test ('VariadicOption - parse invalid values throws', function(t) {
	const variadicOption = Module.createOption({
		'type': 'variadic',
		'names': ['f'],
		'parameters': 'integer'
	});

	t.true (variadicOption.parameters instanceof IntegerParameter, 'VariadicOption.parameters');
	t.equal (variadicOption.parameters.validator, Number.isInteger, 'Parameter validator function');

	t.throws(() => {
		variadicOption.parse('not-int');
	}, 'VariadicOption with integer parameter - Parsing string');

	t.doesNotThrow(() => {
		const result = variadicOption.parse( 2 );
		t.same(result, 2 );
	});

	t.end();
});
