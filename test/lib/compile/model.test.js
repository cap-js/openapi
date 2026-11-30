const assert = require('node:assert/strict');
const { test } = require('node:test');
const cds = require('@sap/cds');
const { compileToOpenAPI } = require('../../../lib/compile');
const auxiliaryModel = require('../../../lib/compile/auxiliary');

// JSON snapshots miss linking, symbols, non-enumerable metadata and replacement
// of equal-looking objects. Record descriptors and identity without invoking getters.
function snapshot(model) {
  const objects = new Map();
  function visit(value) {
    if (value === null || typeof value !== 'object' || objects.has(value)) return;
    const prototype = Object.getPrototypeOf(value);
    const descriptors = Object.getOwnPropertyDescriptors(value);
    objects.set(value, { prototype, descriptors, extensible: Object.isExtensible(value) });
    for (const key of Reflect.ownKeys(descriptors)) {
      const descriptor = descriptors[key];
      if ('value' in descriptor) visit(descriptor.value);
    }
    if (prototype && !Object.hasOwn(prototype, 'constructor')) visit(prototype);
  }
  visit(model);
  return () => {
    for (const [object, { prototype, descriptors, extensible }] of objects) {
      assert.strictEqual(Object.getPrototypeOf(object), prototype, 'model prototype changed');
      assert.strictEqual(Object.isExtensible(object), extensible, 'model extensibility changed');
      const actual = Object.getOwnPropertyDescriptors(object);
      assert.deepStrictEqual(Reflect.ownKeys(actual), Reflect.ownKeys(descriptors), 'model properties changed');
      for (const key of Reflect.ownKeys(descriptors)) {
        const expected = descriptors[key];
        assert.deepStrictEqual(Reflect.ownKeys(actual[key]), Reflect.ownKeys(expected));
        for (const attribute of Reflect.ownKeys(expected)) {
          assert.strictEqual(actual[key][attribute], expected[attribute],
            `${String(key)} descriptor ${String(attribute)} changed`);
        }
      }
    }
  };
}

function freezeModel(model, seen = new WeakSet()) {
  if (model === null || typeof model !== 'object' || seen.has(model)) return model;
  seen.add(model);
  const descriptors = Object.getOwnPropertyDescriptors(model);
  for (const key of Reflect.ownKeys(descriptors)) {
    if ('value' in descriptors[key]) freezeModel(descriptors[key].value, seen);
  }
  const prototype = Object.getPrototypeOf(model);
  if (prototype && !Object.hasOwn(prototype, 'constructor')) freezeModel(prototype, seen);
  return Object.freeze(model);
}

const source = `
  namespace mutation;
  entity Books { key ID: UUID; title: String; }
  @protocol: ['odata', 'rest']
  service AdminService {
    @odata.draft.enabled
    entity Books as projection on mutation.Books;
    function mapping(@mandatory first: String, @mandatory second: String not null) returns String;
    function optional(value: String) returns String;
  }
`;

for (const [name, prepare] of [
  ['raw', model => model],
  ['linked', model => cds.linked(model)],
  ['runtime draft', model => cds.compile.for.nodejs(model)],
]) {
  test(`OpenAPI compilation never mutates the ${name} model`, () => {
    const model = prepare(cds.compile.to.csn(source));
    // Include a symbol-keyed object to check isolation of non-JSON metadata.
    model[Symbol('metadata')] = { nested: { value: 1 } };
    const unchanged = snapshot(model);
    for (let i = 0; i < 2; i++) {
      const docs = [...compileToOpenAPI(model, { service: 'mutation.AdminService' })];
      assert.strictEqual(docs.length, 2);
      for (const [doc, metadata] of docs) {
        assert.strictEqual(doc.paths['/mapping'].get.parameters[0].required, true);
        assert.ok(Object.keys(doc.paths).some(path => path.startsWith('/Books')));
        assert.ok(doc.servers[0].url.includes(metadata.file.endsWith('.rest') ? '/rest/' : '/odata/v4/'));
      }
      unchanged();
    }
    const v4doc = compileToOpenAPI(model, { service: 'mutation.AdminService', 'odata-version': '4.0' });
    assert.ok(v4doc.paths['/mapping(first={first},second={second})'],
      'mandatory overrides must also preserve inline function URLs in OData 4.0');
    unchanged();
    assert.throws(() => compileToOpenAPI(model, { service: 'MissingService' }));
    unchanged();
  });

  test(`OpenAPI compiles a deeply frozen ${name} model`, () => {
    const model = freezeModel(prepare(cds.compile.to.csn(source)));
    assert.strictEqual([...compileToOpenAPI(model, { service: 'all' })].length, 2);
  });

  test(`EDM errors leave the ${name} model untouched`, () => {
    const model = prepare(cds.compile.to.csn(source.replace('@mandatory first', 'first')));
    const unchanged = snapshot(model);
    assert.throws(() => compileToOpenAPI(model, { service: 'mutation.AdminService' }), /mandatory after optional/);
    unchanged();
  });

  test(`mandatory parameter enrichment leaves every ${name} parameter unchanged`, () => {
    const model = prepare(cds.compile.to.csn(`
      @protocol: 'rest'
      service S {
        function f(
          @mandatory added: String,
          @mandatory existing: String not null,
          @mandatory explicitNullable: String,
          optional: String
        ) returns String;
      }
    `));
    const params = model.definitions['S.f'].params;
    params.explicitNullable.notNull = false;
    assert.strictEqual(Object.hasOwn(params.added, 'notNull'), false);
    assert.strictEqual(params.existing.notNull, true);
    assert.strictEqual(Object.hasOwn(params.optional, 'notNull'), false);
    const unchanged = snapshot(model);

    for (let i = 0; i < 2; i++) {
      const doc = compileToOpenAPI(model);
      assert.deepStrictEqual(
        doc.paths['/f'].get.parameters.map(({ name, required }) => [name, required]),
        [['added', true], ['existing', true], ['explicitNullable', false], ['optional', false]],
      );
      assert.strictEqual(Object.hasOwn(params.added, 'notNull'), false);
      assert.strictEqual(params.existing.notNull, true);
      assert.strictEqual(params.explicitNullable.notNull, false);
      assert.strictEqual(Object.hasOwn(params.optional, 'notNull'), false);
      unchanged();
    }
  });

  test(`mandatory parameters with null nullability compile in the ${name} model`, () => {
    const model = prepare(cds.compile.to.csn(`
      service S {
        function f(@mandatory first: String, second: String not null, optional: String) returns String;
      }
    `));
    const params = model.definitions['S.f'].params;
    params.first.notNull = null;
    params.optional.notNull = null;
    const unchanged = snapshot(model);
    for (let i = 0; i < 2; i++) {
      const doc = compileToOpenAPI(model);
      assert.deepStrictEqual(
        doc.paths['/f'].get.parameters.map(({ name, required }) => [name, required]),
        [['first', true], ['second', true], ['optional', false]],
      );
      unchanged();
    }
  });

  for (const protocol of [undefined, 'rest', ['odata', 'rest'], ['rest', 'odata']]) {
    test(`service path resolution preserves the ${name} model with protocol ${JSON.stringify(protocol)}`, () => {
      const model = prepare(cds.compile.to.csn(`
        @path: 'catalog'
        service S { entity Books { key ID: UUID; } }
      `));
      if (protocol !== undefined) model.definitions.S['@protocol'] = protocol;
      const unchanged = snapshot(model);
      const result = compileToOpenAPI(model, { service: 'S' });
      const docs = result[Symbol.iterator] ? [...result].map(([doc]) => doc) : [result];
      const protocols = Array.isArray(protocol) ? protocol : [protocol ?? 'odata'];
      assert.deepStrictEqual(docs.map(doc => doc.servers[0].url),
        protocols.map(kind => kind === 'rest' ? '/rest/catalog' : '/odata/v4/catalog'));
      assert.strictEqual(Object.hasOwn(model.definitions.S, '@protocol'), protocol !== undefined);
      unchanged();
    });
  }
}

test('auxiliary model preserves runtime references and redirects nested writes', () => {
  const model = cds.compile.for.nodejs(cds.compile.to.csn(source));
  const unchanged = snapshot(model);
  const view = auxiliaryModel(model);
  const active = model.definitions['mutation.AdminService.Books'];
  assert.strictEqual(view._4nodejs, view);
  assert.strictEqual(view.definitions['mutation.AdminService.Books'].drafts.actives,
    view.definitions['mutation.AdminService.Books']);
  assert.strictEqual(view.definitions['mutation.AdminService.Books']._service,
    view.definitions['mutation.AdminService']);
  assert.strictEqual(Object.getPrototypeOf(view.definitions['mutation.AdminService.Books']),
    view.definitions['mutation.Books']);
  assert.strictEqual(active.drafts.actives, active);
  const param = model.definitions['mutation.AdminService.mapping'].params.first;
  const effectiveParam = view.definitions['mutation.AdminService.mapping'].params.first;
  assert.strictEqual(Object.getPrototypeOf(effectiveParam), Object.getPrototypeOf(param));
  effectiveParam.notNull = true;
  Object.defineProperty(effectiveParam, 'cached', { value: true });
  assert.strictEqual(param.notNull, undefined);
  assert.strictEqual(effectiveParam.notNull, true);
  assert.strictEqual(effectiveParam.cached, true);
  unchanged();
});

test('upstream-cloned runtime drafts lose required metadata and fail without input mutation', () => {
  // ORD 1.11.0 clones and minifies cds.model before calling OpenAPI (#204).
  // The proxy can preserve existing metadata, but cannot recover stripped flags.
  const runtime = cds.compile.for.nodejs(cds.compile.to.csn(source));
  assert.strictEqual(runtime.meta.transformation, 'odata');
  const cloned = cds.clone(runtime);
  assert.strictEqual(cloned.meta.transformation, undefined);
  assert.strictEqual(cloned.definitions['mutation.AdminService.Books'].elements.DraftAdministrativeData.virtual, true);
  const unchanged = snapshot(cloned);
  assert.throws(() => compileToOpenAPI(cloned, { service: 'mutation.AdminService' }), /virtual.*association/s);
  unchanged();
});

test('valid runtime draft metadata survives OpenAPI compilation and downstream reuse', () => {
  const model = cds.compile.for.nodejs(cds.compile.to.csn(`
    namespace db;
    entity Books { key ID: UUID; title: String; }
    service S {
      @odata.draft.enabled
      entity Books as projection on db.Books;
    }
  `));
  const metadata = Object.getOwnPropertyDescriptor(model.meta, 'transformation');
  assert.strictEqual(metadata.value, 'odata');
  assert.strictEqual(metadata.enumerable, false);
  const draftAdmin = model.definitions['db.S.Books'].elements.DraftAdministrativeData;
  assert.strictEqual(draftAdmin.virtual, true);
  const unchanged = snapshot(model);

  for (let i = 0; i < 2; i++) {
    assert.ok(compileToOpenAPI(model, { service: 'db.S' }).paths['/Books']);
    assert.deepStrictEqual(Object.getOwnPropertyDescriptor(model.meta, 'transformation'), metadata);
    assert.strictEqual(model.definitions['db.S.Books'].elements.DraftAdministrativeData, draftAdmin);
    assert.strictEqual(draftAdmin.virtual, true);
    unchanged();
  }
  // Unlike the cloned model above, the original is still consumable downstream.
  assert.doesNotThrow(() => cds.compile.to.edm(model, { service: 'db.S', to: 'openapi' }));
});

test('CAP linking and getter caches are stored in auxiliary state', () => {
  const model = cds.compile.to.csn('service S { entity E { key ID: UUID; } }');
  const unchanged = snapshot(model);
  const view = auxiliaryModel(model);
  cds.linked(view);
  assert.strictEqual(view.services[0], view.definitions.S);
  assert.strictEqual(view.definitions.S.entities.E, view.definitions['S.E']);
  assert.strictEqual(view.definitions['S.E']._service, view.definitions.S);
  assert.strictEqual(view.definitions['S.E'].elements.ID.parent, view.definitions['S.E']);
  unchanged();
});

test('EDM hooks see auxiliary changes without modifying the input model', () => {
  const model = cds.compile.to.csn('service S { entity E { key ID: UUID; } }');
  const unchanged = snapshot(model);
  const handler = csn => { csn.definitions.S['@Core.Description'] = 'Description from EDM hook'; };
  cds.on('compile.to.edmx', handler);
  try {
    const doc = compileToOpenAPI(model);
    assert.strictEqual(doc.info.description, 'Description from EDM hook');
    unchanged();
  } finally {
    cds.removeListener('compile.to.edmx', handler);
  }
});

test('EDM hooks can delete annotations without modifying the input model', () => {
  const model = cds.compile.to.csn(`
    @Core.Description: 'Original description'
    service S { entity E { key ID: UUID; } }
  `);
  const unchanged = snapshot(model);
  const handler = csn => { delete csn.definitions.S['@Core.Description']; };
  cds.on('compile.to.edmx', handler);
  try {
    for (let i = 0; i < 2; i++) {
      const doc = compileToOpenAPI(model);
      assert.ok(!doc.info.description?.includes('Original description'));
      unchanged();
    }
  } finally {
    cds.removeListener('compile.to.edmx', handler);
  }
});

test('EDM hooks can push to annotation arrays without modifying the input model', () => {
  const model = cds.compile.to.csn(`
    @protocol: ['odata']
    service S { entity E { key ID: UUID; } }
  `);
  const unchanged = snapshot(model);
  const handler = csn => { csn.definitions.S['@protocol'].push('rest'); };
  cds.on('compile.to.edmx', handler);
  try {
    for (let i = 0; i < 2; i++) {
      const docs = [...compileToOpenAPI(model)];
      assert.deepStrictEqual(docs.map(([, metadata]) => metadata.file), ['S.odata', 'S.rest']);
      unchanged();
    }
  } finally {
    cds.removeListener('compile.to.edmx', handler);
  }
});

test('OpenAPI defaults do not modify shared configuration', () => {
  const previous = cds.env.openapi;
  try {
    const config = {};
    cds.env.openapi = config;
    compileToOpenAPI(cds.compile.to.csn('service S { entity E { key ID: UUID; } }'));
    assert.deepStrictEqual(config, {});
  } finally {
    cds.env.openapi = previous;
  }
});

for (const descriptor of [{ writable: false }, { value: 'Replacement description' }]) {
  test(`EDM hooks preserve annotation descriptors when applying ${JSON.stringify(descriptor)}`, () => {
    const model = cds.compile.to.csn(`
      @Core.Description: 'Original description'
      service S { entity E { key ID: UUID; } }
    `);
    const unchanged = snapshot(model);
    const handler = csn => { Object.defineProperty(csn.definitions.S, '@Core.Description', descriptor); };
    cds.on('compile.to.edmx', handler);
    try {
      for (let i = 0; i < 2; i++) {
        assert.strictEqual(compileToOpenAPI(model).info.description, descriptor.value ?? 'Original description');
        unchanged();
      }
    } finally {
      cds.removeListener('compile.to.edmx', handler);
    }
  });
}

test('EDM hooks can reorder function parameters by deleting and reinserting them', () => {
  const model = cds.compile.to.csn(`
    service S { function f(optional: String, required: String not null) returns String; }
  `);
  const unchanged = snapshot(model);
  const handler = csn => {
    const params = csn.definitions['S.f'].params;
    const optional = params.optional;
    delete params.optional;
    params.optional = optional;
  };
  cds.on('compile.to.edmx', handler);
  try {
    for (let i = 0; i < 2; i++) {
      assert.deepStrictEqual(
        compileToOpenAPI(model).paths['/f'].get.parameters.map(({ name, required }) => [name, required]),
        [['required', true], ['optional', false]],
      );
      unchanged();
    }
  } finally {
    cds.removeListener('compile.to.edmx', handler);
  }
});

test('EDM-hook assignments on derived objects do not modify the base service', () => {
  const model = cds.compile.to.csn(`
    @Core.Description: 'Original description'
    service S { entity E { key ID: UUID; } }
  `);
  const unchanged = snapshot(model);
  const handler = csn => {
    const derived = Object.create(csn.definitions.S);
    derived['@Core.Description'] = 'Derived description';
    assert.strictEqual(Object.hasOwn(derived, '@Core.Description'), true);
  };
  cds.on('compile.to.edmx', handler);
  try {
    assert.strictEqual(compileToOpenAPI(model).info.description, 'Original description');
    unchanged();
  } finally {
    cds.removeListener('compile.to.edmx', handler);
  }
});

test('EDM hooks can traverse circular runtime CSN references without wrapping proxies again', () => {
  const model = cds.compile.for.nodejs(cds.compile.to.csn(source));
  const unchanged = snapshot(model);
  const handler = csn => {
    const active = csn.definitions['mutation.AdminService.Books'];
    for (let i = 0; i < 100; i++) {
      assert.strictEqual(csn._4nodejs, csn);
      assert.strictEqual(active.drafts.actives, active);
      assert.strictEqual(active._service, csn.definitions['mutation.AdminService']);
    }
    active.drafts.actives['@Core.Description'] = 'Description through circular reference';
  };
  cds.on('compile.to.edmx', handler);
  try {
    for (let i = 0; i < 2; i++) {
      const docs = [...compileToOpenAPI(model, { service: 'mutation.AdminService' })];
      for (const [doc] of docs) {
        assert.ok(JSON.stringify(doc).includes('Description through circular reference'));
      }
      unchanged();
    }
  } finally {
    cds.removeListener('compile.to.edmx', handler);
  }
});

test('circular JSON annotations are rejected by CAP with and without the overlay', () => {
  for (const compile of [model => cds.compile.to.edm(model, { to: 'openapi' }), compileToOpenAPI]) {
    const model = cds.compile.to.csn('service S { entity E { key ID: UUID; } }');
    const annotation = {};
    annotation.self = annotation;
    model.definitions.S['@OpenAPI.Extensions'] = annotation;
    const unchanged = snapshot(model);
    assert.throws(() => compile(model), /circular|call stack/i);
    if (compile === compileToOpenAPI) unchanged();
  }
});
