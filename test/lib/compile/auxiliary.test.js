const assert = require('node:assert/strict');
const { test } = require('node:test');
const auxiliaryModel = require('../../../lib/compile/auxiliary');

test('auxiliary reads are lazy and preserve cycles and shared references', () => {
  let reads = 0;
  const nested = { value: 1, get computed() { reads++; return this.value; } };
  const model = { nested, alias: nested };
  model.self = model;
  const view = auxiliaryModel(model);
  assert.strictEqual(reads, 0);
  assert.strictEqual(view.self, view);
  assert.strictEqual(view.nested, view.alias);
  assert.strictEqual(reads, 0);
  view.nested.value = undefined;
  assert.strictEqual(view.alias.computed, undefined);
  assert.strictEqual(reads, 1);
  assert.strictEqual(model.nested.value, 1);
  assert.strictEqual(auxiliaryModel(model).nested.value, 1);
});

test('definitions, symbols and enumeration include local and original properties', () => {
  const symbol = Symbol('metadata');
  const model = { nested: { original: true } };
  const view = auxiliaryModel(model);
  Object.defineProperty(view.nested, 'hidden', { value: { count: 1 } });
  view.nested[symbol] = { value: 2 };
  view.nested[symbol].value++;
  assert.strictEqual('original' in view.nested, true);
  assert.strictEqual(view.nested.original, true);
  assert.deepStrictEqual(Object.keys(view.nested), ['original']);
  assert.deepStrictEqual(Reflect.ownKeys(view.nested), ['original', 'hidden', symbol]);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view.nested, 'hidden').value, view.nested.hidden);
  assert.strictEqual(view.nested[symbol].value, 3);
  assert.deepStrictEqual(model, { nested: { original: true } });
});

test('getters store caches locally and writes shadow original accessors', () => {
  const model = {
    value: 2,
    get computed() { return this.cached ??= this.value * 2; },
    set input(_) { assert.fail('writes must go to the overlay, not the original setter'); },
  };
  const view = auxiliaryModel(model);
  assert.strictEqual(view.computed, 4);
  assert.strictEqual(view.cached, 4);
  view.input = 3;
  assert.strictEqual(view.input, 3);
  view.value = 3;
  delete view.cached;
  assert.strictEqual(view.computed, 6);
  assert.strictEqual(model.value, 2);
  assert.strictEqual(Object.hasOwn(model, 'cached'), false);
  assert.strictEqual(Object.hasOwn(model, 'input'), true);
});

test('deletion hides original and local properties from reads and reflection', () => {
  const symbol = Symbol('metadata');
  const model = Object.freeze({ value: 1, [symbol]: true });
  const view = auxiliaryModel(model);
  view.value = 2;
  assert.strictEqual(delete view.value, true);
  assert.strictEqual(delete view.value, true);
  assert.strictEqual(delete view[symbol], true);
  assert.strictEqual(view.value, undefined);
  assert.strictEqual(view[symbol], undefined);
  assert.strictEqual('value' in view, false);
  assert.strictEqual(symbol in view, false);
  assert.strictEqual(Object.hasOwn(view, 'value'), false);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'value'), undefined);
  assert.deepStrictEqual(Reflect.ownKeys(view), []);
  view.value = 3;
  Object.defineProperty(view, symbol, { value: false });
  assert.strictEqual(view.value, 3);
  assert.strictEqual(view[symbol], false);
  assert.deepStrictEqual(model, { value: 1, [symbol]: true });
});

test('deleting an own property reveals inherited properties, not the original own value', () => {
  const model = { value: 1 };
  Object.setPrototypeOf(model, { value: 2 });
  const view = auxiliaryModel(model);
  delete view.value;
  assert.strictEqual(view.value, 2);
  assert.strictEqual('value' in view, true);
  assert.strictEqual(Object.hasOwn(view, 'value'), false);
  assert.strictEqual(model.value, 1);
});

test('prototype changes and inherited auxiliary properties leave the source untouched', () => {
  const model = { base: { notNull: false }, param: {} };
  const view = auxiliaryModel(model);
  Object.setPrototypeOf(view.param, view.base);
  view.base.notNull = true;
  assert.strictEqual(view.param.notNull, true);
  assert.strictEqual(Object.getPrototypeOf(view.param), view.base);
  assert.strictEqual(model.base.notNull, false);
  assert.strictEqual(Object.getPrototypeOf(model.param), Object.prototype);
  assert.throws(() => Object.setPrototypeOf(view.base, view.param), TypeError);
});

test('arrays preserve their shape and allow local enrichment of entries', () => {
  const model = { values: [{ value: 1 }, { value: 2 }] };
  const view = auxiliaryModel(model);
  assert.strictEqual(Array.isArray(view.values), true);
  assert.strictEqual(view.values.length, 2);
  assert.deepStrictEqual(view.values.map(entry => entry.value), [1, 2]);
  view.values[0].extra = true;
  view.values.metadata = { count: 2 };
  assert.strictEqual(view.values[0].extra, true);
  assert.strictEqual(view.values.metadata.count, 2);
  assert.deepStrictEqual(model, { values: [{ value: 1 }, { value: 2 }] });
});

test('array mutations and length updates stay local, including frozen source arrays', () => {
  const model = Object.freeze([1, 2, 3]);
  const view = auxiliaryModel(model);
  assert.strictEqual(view.push(4), 4);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'length').configurable, false);
  assert.strictEqual(view.pop(), 4);
  assert.strictEqual(view.shift(), 1);
  assert.strictEqual(view.unshift(5), 3);
  assert.deepStrictEqual(view.splice(1, 1, 6, 7), [2]);
  assert.deepStrictEqual([...view], [5, 6, 7, 3]);
  Object.defineProperty(view, 'length', { value: 1 });
  view.length = 3;
  assert.deepStrictEqual(Object.keys(view), ['0']);
  assert.strictEqual('1' in view, false);
  assert.strictEqual(view[2], undefined);
  assert.strictEqual(delete view.length, false);
  assert.deepStrictEqual(model, [1, 2, 3]);
});

test('frozen source objects can have auxiliary overrides without being copied', () => {
  const model = Object.freeze({ nested: Object.freeze({ value: 1 }) });
  const view = auxiliaryModel(model);
  view.nested.value = 2;
  assert.strictEqual(view.nested.value, 2);
  assert.strictEqual(model.nested.value, 1);
  assert.throws(() => Object.preventExtensions(view), TypeError);
  assert.deepStrictEqual(Object.keys(view), ['nested']);
});

test('partial descriptor updates preserve existing data, accessors and attributes', () => {
  const model = { value: { count: 1 }, get computed() { return this.value.count; } };
  const view = auxiliaryModel(model);
  const value = view.value;
  Object.defineProperty(view, 'value', { writable: false });
  assert.strictEqual(view.value, value);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'value').enumerable, true);
  assert.strictEqual(Reflect.set(view, 'value', {}), false);
  Object.defineProperty(view, 'computed', { enumerable: false });
  assert.strictEqual(view.computed, 1);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'computed').get,
    Object.getOwnPropertyDescriptor(model, 'computed').get);
  Object.defineProperty(view, 'value', { value: { count: 2 } });
  assert.strictEqual(view.computed, 2);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'value').writable, false);
  assert.strictEqual(model.value.count, 1);
});

test('new local descriptors honor read-only flags and invoke setters on the receiver', () => {
  const view = auxiliaryModel({});
  Object.defineProperty(view, 'readonly', { value: 1, configurable: false });
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'readonly').configurable, false);
  assert.strictEqual(Reflect.set(view, 'readonly', {}), false);
  assert.strictEqual(Reflect.deleteProperty(view, 'readonly'), false);
  assert.strictEqual(view.readonly, Object.getOwnPropertyDescriptor(view, 'readonly').value);
  Object.defineProperty(view, 'input', {
    get() { return this.cached; },
    set(value) { this.cached = value; },
  });
  view.input = 2;
  assert.strictEqual(view.input, 2);
  assert.strictEqual(view.cached, 2);
  assert.strictEqual(Reflect.set(view, 'input', 3, view), true);
  assert.strictEqual(view.cached, 3);
  const input = {};
  Object.defineProperty(view, 'identity', { set(value) { assert.strictEqual(value, input); } });
  view.identity = input;
  assert.strictEqual(Reflect.defineProperty(view, 'unsupported', {
    value: {}, configurable: false, writable: false,
  }), false);
  assert.strictEqual(Object.hasOwn(view, 'unsupported'), false);
  const original = view.cached;
  Object.defineProperty(view, 'cached', { configurable: false });
  assert.strictEqual(Reflect.defineProperty(view, 'cached', { value: {}, writable: false }), false);
  assert.strictEqual(view.cached, original);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'cached').writable, true);
});

test('enumeration preserves reinsertion, numeric index and symbol ordering', () => {
  const symbol = Symbol('original');
  const added = Symbol('added');
  const model = { first: 1, second: 2, [symbol]: true };
  const view = auxiliaryModel(model);
  view[2] = 'two';
  view[0] = 'zero';
  view[added] = true;
  delete view.first;
  view.first = 3;
  assert.deepStrictEqual(Reflect.ownKeys(view), ['0', '2', 'second', 'first', symbol, added]);
  assert.deepStrictEqual(Object.values(view), ['zero', 'two', 2, 3]);
  const sparse = new Array(3);
  sparse[2] = 'two';
  const array = auxiliaryModel(sparse);
  array[0] = 'zero';
  assert.deepStrictEqual(Object.keys(array), ['0', '2']);
  assert.deepStrictEqual(Object.values(array), ['zero', 'two']);
  assert.deepStrictEqual(Object.keys(model), ['first', 'second']);
});

test('inherited writes and Reflect.set write to the receiver, not the base overlay', () => {
  const model = { base: { value: 1 }, child: {} };
  const view = auxiliaryModel(model);
  const derived = Object.create(view.base);
  derived.value = 2;
  assert.strictEqual(Object.hasOwn(derived, 'value'), true);
  assert.strictEqual(derived.value, 2);
  assert.strictEqual(view.base.value, 1);
  assert.strictEqual(Reflect.set(view.base, 'value', 3, view.child), true);
  assert.strictEqual(view.child.value, 3);
  assert.strictEqual(view.base.value, 1);
  view.base.value = 4;
  derived.value = 5;
  assert.strictEqual(view.base.value, 4);
  assert.strictEqual(derived.value, 5);
  assert.strictEqual(Reflect.set(view.base, 'value', 6, 0), false);
  const assigned = {};
  derived.value = assigned;
  assert.strictEqual(derived.value, assigned);
  assert.deepStrictEqual(model, { base: { value: 1 }, child: {} });
});

test('prototype cycles are rejected for both source objects and their cached proxies', () => {
  const model = { base: {}, child: {} };
  const view = auxiliaryModel(model);
  assert.strictEqual(Reflect.setPrototypeOf(view, model), false);
  assert.strictEqual(Reflect.setPrototypeOf(view.base, model.base), false);
  assert.strictEqual(Reflect.setPrototypeOf(view.child, model.base), true);
  assert.strictEqual(Object.getPrototypeOf(view.child), view.base);
  assert.strictEqual(Reflect.setPrototypeOf(view.base, model.child), false);
  const derived = Object.create(view.base);
  assert.strictEqual(Reflect.setPrototypeOf(view.base, derived), false);
  assert.strictEqual(view.base.missing, undefined);
  assert.strictEqual(view.child.missing, undefined);
  assert.strictEqual(Object.getPrototypeOf(model.child), Object.prototype);
});

test('a constructor property alone does not make a CSN-local prototype a class prototype', () => {
  const parent = { constructor: 'metadata', nested: { value: 1 } };
  const model = Object.create(parent);
  const view = auxiliaryModel(model);
  const prototype = Object.getPrototypeOf(view);
  assert.notStrictEqual(prototype, parent);
  prototype.nested.value = 2;
  assert.strictEqual(view.nested.value, 2);
  assert.strictEqual(parent.nested.value, 1);
});

test('frozen circular graphs reuse proxies through arrays, getters, symbols and descriptors', () => {
  const symbol = Symbol('cycle');
  const model = { get root() { return this; }, list: [] };
  const child = { parent: model };
  model.list.push(child, model.list);
  model[symbol] = child;
  Object.defineProperty(model, 'self', { value: model });
  Object.freeze(child);
  Object.freeze(model.list);
  Object.freeze(model);
  const view = auxiliaryModel(model);
  const effectiveChild = view.list[0];
  for (let i = 0; i < 1000; i++) {
    assert.strictEqual(view.self, view);
    assert.strictEqual(view.root, view);
    assert.strictEqual(view.list[1], view.list);
    assert.strictEqual(effectiveChild.parent, view);
    assert.strictEqual(view[symbol], effectiveChild);
    assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'self').value, view);
  }
  Object.defineProperty(view, 'locked', { value: view, configurable: false });
  assert.strictEqual(view.locked, view);
  assert.strictEqual(Object.getOwnPropertyDescriptor(view, 'locked').value, view);
  effectiveChild.local = { root: model, child };
  assert.strictEqual(effectiveChild.local.root, view);
  assert.strictEqual(effectiveChild.local.child, effectiveChild);
  assert.strictEqual(Object.hasOwn(child, 'local'), false);
  assert.notStrictEqual(auxiliaryModel(model).self, view);
  assert.throws(() => JSON.stringify(view), /circular/i);
});

test('wrapping deep circular graphs does not recursively traverse data properties', () => {
  const model = {};
  let current = model;
  for (let i = 0; i < 10000; i++) current = current.next = {};
  current.next = model;
  const view = auxiliaryModel(model);
  current = view;
  for (let i = 0; i < 10001; i++) current = current.next;
  assert.strictEqual(current, view);
});
