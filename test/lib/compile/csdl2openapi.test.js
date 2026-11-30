const assert = require("assert");
const { test, describe, it } = require("node:test");

//TODO:
// title/description on action/function (import), with fallback from import to action/function
// title/description on action/function return type
// title/description on path parameters for keys
// title/description on entity types for POST and PATCH request bodies
// tags: Core.Description on entity type as fallback for description on entity set/singleton
// Nullable on action/function return type
// @Core.Example
// reference undefined type: silent for included schema, warning for local schema
// key-aliases: one and more segments
// navigation properties inherited from base type A.n1 -> B.n2 -> C.n3
// collection-navigation to entity type without key or unknown entity type: suppress path item with key segment
// remaining Edm types, especially Geo* - see odata-definitions.json
// (external) annotations on actions, functions, parameters, returntype
// control mapping of reference URLs

const lib = require("../../../lib/compile/csdl2openapi.js");

const example1 = require("./data/csdl-16.1.json");
const result1 = require("./data/csdl-16.1.openapi3.json");

const example2 = require("./data/TripPin.json");
const result2 = require("./data/TripPin.openapi3.json");

const example5 = require("./data/annotations.json");
const result5 = require("./data/annotations.openapi3.json");

const example6 = require("./data/containment.json");
const result6 = require("./data/containment.openapi3.json");

const example7 = require("./data/authorization.json");
const result7 = require("./data/authorization.openapi3.json");

const example8 = require("./data/descriptions.json");
const result8 = require("./data/descriptions.openapi3.json");

const example9 = require("./data/custom-parameters.json");
const result9 = require("./data/custom-parameters.openapi3.json");

const example10 = require("./data/immutable-composition.json");
const result10 = require("./data/immutable-composition.openapi3.json");

const example11 = require("./data/description-fallback.json");
const result11 = require("./data/description-fallback.openapi3.json");

const example12 = require("./data/autoexposed-texts.json");
const result12 = require("./data/autoexposed-texts.openapi3.json");

const example13 = require("./data/autoexposed-direct.json");
const result13 = require("./data/autoexposed-direct.openapi3.json");

const exampleBackRef = require("./data/back-reference.json");
const resultBackRef = require("./data/back-reference.openapi3.json");

const example14 = require("./data/autoexposed-composition.json");
const result14 = require("./data/autoexposed-composition.openapi3.json");

const example15 = require("./data/autoexposed-codelist.json");
const result15 = require("./data/autoexposed-codelist.openapi3.json");

describe("Examples", () => {
  test("csdl-16.1", () => {
    const openapi = lib.csdl2openapi(example1, { diagram: true });
    check(openapi, result1);
  });

  test("TripPin", () => {
    const openapi = lib.csdl2openapi(example2, {
      host: "services.odata.org",
      basePath: "/V4/(S(cnbm44wtbc1v5bgrlek5lpcc))/TripPinServiceRW",
      diagram: true,
    });
    check(openapi, result2);
  });

  test("annotations", () => {
    const openapi = lib.csdl2openapi(example5, { diagram: true });
    check(openapi, result5);
  });

  test("containment", () => {
    const openapi = lib.csdl2openapi(example6, { diagram: true });
    check(openapi, result6);
  });

  test("authorization", () => {
    const openapi = lib.csdl2openapi(example7, { diagram: true });
    check(openapi, result7);
  });

  test("descriptions", () => {
    const openapi = lib.csdl2openapi(example8, { diagram: true });
    check(openapi, result8);
  });

  test("custom-parameters", () => {
    const openapi = lib.csdl2openapi(example9, { diagram: true });
    check(openapi, result9);
  });

  test("immutable-composition", () => {
    const openapi = lib.csdl2openapi(example10, { diagram: true });
    check(openapi, result10);
  });

  test("description-fallback", () => {
    const openapi = lib.csdl2openapi(example11, { diagram: true });
    check(openapi, result11);
  });

  test("autoexposed-texts", () => {
    const openapi = lib.csdl2openapi(example12);
    check(openapi, result12);
  });

  test("autoexposed-direct", () => {
    const openapi = lib.csdl2openapi(example13);
    check(openapi, result13);
  });

  test("back-reference", () => {
    const openapi = lib.csdl2openapi(exampleBackRef, { diagram: false });
    check(openapi, resultBackRef);
  });

  test("autoexposed-composition", () => {
    const openapi = lib.csdl2openapi(example14);
    check(openapi, result14);
  });

  test("autoexposed-codelist", () => {
    const openapi = lib.csdl2openapi(example15);
    check(openapi, result15);
  });
});

describe("Edge cases", () => {
  test("empty input", () => {
    const csdl = {};
    const expected = {
      openapi: "3.0.2",
      info: {
        title:
          "Use the title annotation on your CDS service to provide a meaningful title.",
        description: "",
        version: "",
      },
      paths: {},
      "x-odata-version": "4.01",
      "x-sap-api-type": "ODATAV4",
      "x-sap-shortText":
        "Use the Core.Description annotation on your CDS service to provide a meaningful short text.",
      components: { schemas: {} },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(openapi, expected, "Empty CSDL document");
  });

  test("omit unused types", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [{ $Namespace: "Org.OData.Core.V1", $Alias: "Core" }],
        },
      },
      ReuseTypes: {
        entityType: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          val: { $Type: "ReuseTypes.typeDefinition" },
        },
        typeDefinition: {
          $Kind: "TypeDefinition",
          $UnderlyingType: "Edm.DateTimeOffset",
        },
        typeDefinition3: {
          $Kind: "TypeDefinition",
          $UnderlyingType: "Edm.DateTimeOffset",
          $Precision: 3,
        },
      },
    };
    const expected = {
      openapi: "3.0.2",
      info: {
        title:
          "Use the title annotation on your CDS service to provide a meaningful title.",
        description: "",
        version: "",
      },
      paths: {},
      "x-odata-version": "4.01",
      "x-sap-api-type": "ODATAV4",
      "x-sap-shortText":
        "Use the Core.Description annotation on your CDS service to provide a meaningful short text.",
      components: {
        schemas: {},
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(openapi, expected, "Empty CSDL document");
  });

  test("omit unused types with cyclic references", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [{ $Namespace: "Org.OData.Core.V1", $Alias: "Core" }],
        },
      },
      ReuseTypes: {
        entityType: {
          "@Core.Description": "Core.Description",
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          nav: { $Kind: "NavigationProperty", $Type: "ReuseTypes.otherType" },
        },
        otherType: {
          "@Core.Description": "Core.Description",
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          nav: { $Kind: "NavigationProperty", $Type: "ReuseTypes.entityType" },
        },
      },
    };
    const expected = {
      openapi: "3.0.2",
      info: {
        title:
          "Use the title annotation on your CDS service to provide a meaningful title.",
        description: "",
        version: "",
      },
      "x-odata-version": "4.01",
      "x-sap-api-type": "ODATAV4",
      "x-sap-shortText":
        "Use the Core.Description annotation on your CDS service to provide a meaningful short text.",
      paths: {},
      components: {
        schemas: {},
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(openapi, expected, "Empty CSDL document");
  });

  test("InsertRestrictions, UpdateRestrictions, ReadRestrictions", () => {
    //TODO: restrictions
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Core.V1", $Alias: "Core" },
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        noInsert: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          nav: {
            $Type: "this.noInsertPart",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        noInsertPart: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
        },
        noUpdate: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          nav: {
            $Type: "this.noUpdatePart",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        noUpdatetPart: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
        },
        noRead: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          nav: {
            $Type: "this.noReadPart",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        noReadPart: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
        },
        nothing: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          navOne: {
            $Type: "this.nothingPart",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
          navMany: {
            $Type: "this.nothingPart",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
            $Collection: true,
          },
        },
        nothingPart: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
        },
        Container: {
          noInsert: {
            $Type: "this.noInsert",
            $Collection: true,
            "@Capabilities.InsertRestrictions": {
              Insertable: false,
            },
          },
          noUpdate: {
            $Type: "this.noUpdate",
            $Collection: true,
            "@Capabilities.UpdateRestrictions": {
              Updatable: false,
            },
          },
          noRead: {
            $Type: "this.noRead",
            $Collection: true,
            "@Capabilities.InsertRestrictions": {
              Insertable: false,
            },
            "@Capabilities.ReadRestrictions": {
              Readable: false,
            },
          },
          nothing: {
            $Type: "this.nothing",
            $Collection: true,
            "@Capabilities.InsertRestrictions": {
              Insertable: false,
            },
            "@Capabilities.ReadRestrictions": {
              Readable: false,
            },
            "@Capabilities.UpdateRestrictions": {
              Updatable: false,
            },
            "@Capabilities.DeleteRestrictions": {
              Deletable: false,
            },
            "@Capabilities.NavigationRestrictions": {
              RestrictedProperties: [
                {
                  NavigationProperty: "navMany",
                  InsertRestrictions: { Insertable: false },
                  ReadRestrictions: { Readable: false },
                  UpdateRestrictions: { Updatable: false },
                  DeleteRestrictions: { Deletable: false },
                },
                {
                  NavigationProperty: "navOne",
                  ReadRestrictions: { Readable: false },
                  UpdateRestrictions: { Updatable: false },
                },
              ],
            },
          },
        },
      },
    };
    const expected = {
      paths: {
        "/noInsert": {
          get: {},
        },
        "/noInsert('{key}')": {
          get: {},
          patch: {},
          delete: {},
        },
        "/noInsert('{key}')/nav": {
          get: {},
          patch: {},
        },
        "/noUpdate": {
          get: {},
          post: {},
        },
        "/noUpdate('{key}')": {
          get: {},
          delete: {},
        },
        "/noUpdate('{key}')/nav": {
          get: {},
          patch: {},
        },
        "/noRead('{key}')": {
          patch: {},
          delete: {},
        },
        "/noRead('{key}')/nav": {
          get: {},
          patch: {},
        },
        "/$batch": { post: {} },
      },
      components: {
        schemas: {
          "this.noInsert": {},
          "this.noInsert-update": {},
          "this.noInsertPart": {},
          "this.noInsertPart-create": {},
          "this.noInsertPart-update": {},
          "this.noRead-update": {},
          "this.noReadPart": {},
          "this.noReadPart-create": {},
          "this.noReadPart-update": {},
          "this.noUpdate": {},
          "this.noUpdate-create": {},
        },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    console.dir(actual.paths["/nothing"]);
    console.dir(actual.paths["/nothing('{key}')"]);
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(schemas(actual), schemas(expected), "Schemas");
    //TODO: check components.schemas
  });

  test("navigation to entity with all CRUD disabled", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        App: {
          $Kind: "EntityType",
          $Key: ["id"],
          id: { $Type: "Edm.Guid" },
          toExtRefs: {
            $Kind: "NavigationProperty",
            $Collection: true,
            $Type: "this.ExtRef",
          },
        },
        ExtRef: {
          $Kind: "EntityType",
          $Key: ["id"],
          id: { $Type: "Edm.Guid" },
        },
        Container: {
          Apps: { $Type: "this.App", $Collection: true },
          ExtRefs: {
            $Type: "this.ExtRef",
            $Collection: true,
            "@Capabilities.ReadRestrictions": { Readable: false },
            "@Capabilities.InsertRestrictions": { Insertable: false },
            "@Capabilities.UpdateRestrictions": { Updatable: false },
            "@Capabilities.DeleteRestrictions": { Deletable: false },
          },
        },
      },
    };
    const expected = {
      paths: {
        "/Apps": { get: {}, post: {} },
        "/Apps({id})": { get: {}, patch: {}, delete: {} },
        "/Apps({id})/toExtRefs": { get: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
  });

  test("compositions of @readonly entity inherit insert/update/delete restrictions", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        Parent: {
          $Kind: "EntityType",
          $Key: ["id"],
          id: {},
          childMany: {
            $Kind: "NavigationProperty",
            $Type: "this.Child",
            $ContainsTarget: true,
            $Collection: true,
          },
          childOne: {
            $Kind: "NavigationProperty",
            $Type: "this.Child",
            $ContainsTarget: true,
            $Nullable: true,
          },
        },
        Child: {
          $Kind: "EntityType",
          $Key: ["id"],
          id: {},
        },
        Container: {
          Parents: {
            $Type: "this.Parent",
            $Collection: true,
            "@Capabilities.InsertRestrictions": { Insertable: false },
            "@Capabilities.UpdateRestrictions": { Updatable: false },
            "@Capabilities.DeleteRestrictions": { Deletable: false },
          },
        },
      },
    };
    const expected = {
      paths: {
        "/Parents": { get: {} },
        "/Parents('{id}')": { get: {} },
        "/Parents('{id}')/childMany": { get: {} },
        "/Parents('{id}')/childMany('{id_1}')": { get: {} },
        "/Parents('{id}')/childOne": { get: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
  });

  test("circular reference on collect primitive paths", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        source: {
          $Kind: "EntityType",
          $Key: ["s_id"],
          s_id: {},
          complex1: { $Type: "this.complex1" },
          complex2: { $Type: "this.complex2" },
        },
        complex1: {
          $Kind: "ComplexType",
          beforeComplex2: {},
          complex2: { $Type: "this.complex2" },
          afterComplex2: {},
        },
        complex2: {
          $Kind: "ComplexType",
          beforeComplex1: {},
          complex1: { $Type: "this.complex1" },
          afterComplex1: {},
        },
        Container: {
          sources: { $Type: "this.source", $Collection: true },
        },
      },
    };

    const expected_sources_get_param = {
      description:
        "Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)",
      explode: false,
      in: "query",
      name: "$orderby",
      schema: {
        items: {
          enum: [
            "s_id",
            "s_id desc",
            "complex1/beforeComplex2",
            "complex1/beforeComplex2 desc",
            "complex1/complex2/beforeComplex1",
            "complex1/complex2/beforeComplex1 desc",
            "complex1/complex2/afterComplex1",
            "complex1/complex2/afterComplex1 desc",
            "complex1/afterComplex2",
            "complex1/afterComplex2 desc",
            "complex2/beforeComplex1",
            "complex2/beforeComplex1 desc",
            "complex2/complex1/beforeComplex2",
            "complex2/complex1/beforeComplex2 desc",
            "complex2/complex1/afterComplex2",
            "complex2/complex1/afterComplex2 desc",
            "complex2/afterComplex1",
            "complex2/afterComplex1 desc",
          ],
          type: "string",
        },
        type: "array",
        uniqueItems: true,
      },
    };

    const openapi = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(
      openapi.paths["/sources"].get.parameters[5],
      expected_sources_get_param
    );
  });

  test("type definition with @JSON.Schema", () => {
    const csdl = {
      $EntityContainer: "jsonExamples.Container",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Core.V1", $Alias: "Core" },
            { $Namespace: "Org.OData.JSON.V1", $Alias: "JSON" },
          ],
        },
      },
      jsonExamples: {
        Container: {
          single: { $Type: "jsonExamples.single" },
        },
        single: {
          $Kind: "EntityType",
          stream1: { $Type: "jsonExamples.typeDefinitionOld" },
          stream2: { $Type: "jsonExamples.typeDefinitionNew", $MaxLength: 10 },
        },
        typeDefinitionOld: {
          $Kind: "TypeDefinition",
          $UnderlyingType: "Edm.Stream",
          "@JSON.Schema":
            '{"type":"object","additionalProperties":false,"patternProperties":{"^[\\\\w\\\\.\\\\-\\\\/]+$":{"type":"string"}}}',
        },
        typeDefinitionNew: {
          $Kind: "TypeDefinition",
          $UnderlyingType: "Edm.Stream",
          "@JSON.Schema": {
            type: "object",
            additionalProperties: false,
            patternProperties: { "^[\\w\\.\\-\\/]+$": { type: "string" } },
          },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(
      openapi.components.schemas["jsonExamples.typeDefinitionOld"],
      {
        title: "typeDefinitionOld",
        type: "object",
        additionalProperties: false,
        patternProperties: {
          "^[\\w\\.\\-\\/]+$": { type: "string" },
        },
      },
      "JSON property old-style"
    );
    assert.deepStrictEqual(
      openapi.components.schemas["jsonExamples.typeDefinitionNew"],
      {
        title: "typeDefinitionNew",
        type: "object",
        additionalProperties: false,
        patternProperties: {
          "^[\\w\\.\\-\\/]+$": { type: "string" },
        },
      },
      "JSON property new-style"
    );
    assert.deepStrictEqual(
      openapi.components.schemas["jsonExamples.single"].properties.stream2,
      {
        maxLength: 10,
        allOf: [
          { $ref: "#/components/schemas/jsonExamples.typeDefinitionNew" },
        ],
      },
      "MaxLength"
    );
  });

  test("type definition with @Org.OData.JSON.V1.Schema", () => {
    const csdl = {
      $EntityContainer: "jsonExamples.Container",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Core.V1" },
            { $Namespace: "Org.OData.JSON.V1" },
          ],
        },
      },
      jsonExamples: {
        Container: {
          single: { $Type: "jsonExamples.single" },
        },
        single: {
          $Kind: "EntityType",
          stream1: { $Type: "jsonExamples.typeDefinitionOld" },
          stream2: { $Type: "jsonExamples.typeDefinitionNew" },
        },
        typeDefinitionOld: {
          $Kind: "TypeDefinition",
          $UnderlyingType: "Edm.Stream",
          "@Org.OData.JSON.V1.Schema":
            '{"type":"object","additionalProperties":false,"patternProperties":{"^[\\\\w\\\\.\\\\-\\\\/]+$":{"type":"string"}}}',
        },
        typeDefinitionNew: {
          $Kind: "TypeDefinition",
          $UnderlyingType: "Edm.Stream",
          "@Org.OData.JSON.V1.Schema": {
            type: "object",
            additionalProperties: false,
            patternProperties: { "^[\\w\\.\\-\\/]+$": { type: "string" } },
          },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(
      openapi.components.schemas["jsonExamples.typeDefinitionOld"],
      {
        title: "typeDefinitionOld",
        type: "object",
        additionalProperties: false,
        patternProperties: {
          "^[\\w\\.\\-\\/]+$": { type: "string" },
        },
      },
      "JSON property old-style"
    );
    assert.deepStrictEqual(
      openapi.components.schemas["jsonExamples.typeDefinitionNew"],
      {
        title: "typeDefinitionNew",
        type: "object",
        additionalProperties: false,
        patternProperties: {
          "^[\\w\\.\\-\\/]+$": { type: "string" },
        },
      },
      "JSON property new-style"
    );
  });

  test("no key", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        NoKey: { $Kind: "EntityType" },
        Container: { Set: { $Collection: true, $Type: "this.NoKey" } },
      },
    };
    const expected = {
      paths: {
        "/Set": { get: {}, post: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
  });

  test("base type not found", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        Derived: { $Kind: "EntityType", $BaseType: "this.Base" },
        Container: { Set: { $Collection: true, $Type: "this.Derived" } },
      },
    };
    const expected = {
      paths: {
        "/Set": { get: {}, post: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
  });

  test("no inherited key", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        Base: { $Kind: "EntityType" },
        Derived: { $Kind: "EntityType", $BaseType: "this.Base" },
        Container: { Set: { $Collection: true, $Type: "this.Derived" } },
      },
    };
    const expected = {
      paths: {
        "/Set": { get: {}, post: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
  });

  test("inherited key", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        Base: { $Kind: "EntityType", $Key: ["key"], key: {} },
        Derived: { $Kind: "EntityType", $BaseType: "this.Base" },
        Container: { Set: { $Collection: true, $Type: "this.Derived" } },
      },
    };
    const expected = {
      paths: {
        "/Set": { get: {}, post: {} },
        "/Set('{key}')": { get: {}, patch: {}, delete: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
  });

  test("key-as-segment", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Core.V1", $Alias: "Core" },
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        Type: { $Kind: "EntityType", $Key: ["key"], key: {} },
        Type2: {
          $Kind: "EntityType",
          $Key: ["key1", "key2"],
          key1: {},
          key2: {},
        },
        Container: {
          "@Capabilities.BatchSupport": {
            "@Core.Description": "BatchSupport - Description",
            "@Core.LongDescription": "BatchSupport - LongDescription",
          },
          "@Capabilities.KeyAsSegmentSupported": true,
          Set: { $Collection: true, $Type: "this.Type" },
          Set2: { $Collection: true, $Type: "this.Type2" },
        },
      },
    };
    const expected = {
      paths: {
        "/Set": { get: {}, post: {} },
        "/Set/{key}": { get: {}, patch: {}, delete: {} },
        "/Set2": { get: {}, post: {} },
        "/Set2/{key1}/{key2}": { get: {}, patch: {}, delete: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl);
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.strictEqual(
      actual.paths["/$batch"].post.summary,
      "BatchSupport - Description",
      "Batch summary"
    );
    assert.strictEqual(
      actual.paths["/$batch"].post.description,
      'BatchSupport - LongDescription\n\n*Please note that "Try it out" is not supported for this request.*',
      "Batch description"
    );
  });

  test("function without parameters", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        NoParameters: [{ $Kind: "Function", $ReturnType: {} }],
        Container: { fun: { $Function: "this.NoParameters" } },
      },
    };
    const expected = {
      paths: {
        "/fun": { get: {} },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
  });

  test("action without parameters", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        NoParameters: [{ $Kind: "Action", $ReturnType: {} }],
        Container: { act: { $Action: "this.NoParameters" } },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.ok(actual.paths["/act"], "Path /act should exist");
    assert.ok(actual.paths["/act"].post, "POST operation should exist");
    assert.ok(actual.paths["/act"].post.requestBody, "requestBody should exist for action without parameters");
    assert.strictEqual(actual.paths["/act"].post.requestBody.required, false, "requestBody should not be required");
    assert.ok(actual.paths["/act"].post.requestBody.content["application/json"], "application/json content-type should be present");
    assert.deepStrictEqual(
      actual.paths["/act"].post.requestBody.content["application/json"].schema,
      { type: "object" },
      "Schema should be an empty object"
    );
  });

  test("function with complex and optional collection parameter", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Core.V1", $Alias: "Core" },
            { $Namespace: "com.sap.vocabularies.Common.v1", $Alias: "Common" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        Complex: { $Kind: "ComplexType", $OpenType: true },
        ComplexParameters: [
          {
            $Kind: "Function",
            "@Common.Label": "Custom Tag",
            $Parameter: [
              {
                $Name: "complex",
                $Type: "this.Complex",
                "@Core.Description": "param description",
              },
              { $Name: "collection", $Collection: true },
            ],
            $ReturnType: {},
          },
        ],
        OptionalParameter: [
          {
            $Kind: "Function",
            $Parameter: [
              {
                $Name: "complex",
                $Type: "this.Complex",
                "@Core.OptionalParameter": {},
              },
            ],
            $ReturnType: {},
          },
        ],
        Container: {
          funC: { $Function: "this.ComplexParameters" },
          funO: { $Function: "this.OptionalParameter" },
        },
      },
    };
    const expected = {
      paths: {
        "/funO": {
          get: {
            parameters: [
              {
                name: "complex",
                in: "query",
                required: false,
                schema: { type: "string" },
                example: "{}",
                description:
                  "This is URL-encoded JSON of type this.Complex, see [Complex and Collection Literals](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part2-url-conventions.html#sec_ComplexandCollectionLiterals)",
              },
            ],
          },
        },
        "/$batch": { post: {} },
      },
    };
    const path = "/funC";
    expected.paths[path] = {
      get: {
        tags: ["Custom Tag"],
        parameters: [
          {
            name: "complex",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "{}",
            description:
              "param description  \nThis is URL-encoded JSON of type this.Complex, see [Complex and Collection Literals](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part2-url-conventions.html#sec_ComplexandCollectionLiterals)",
          },
          {
            name: "collection",
            in: "query",
            required: true,
            schema: { type: "string" },
            example: "[]",
            description:
              "This is a URL-encoded JSON array with items of type Edm.String, see [Complex and Collection Literals](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part2-url-conventions.html#sec_ComplexandCollectionLiterals)",
          },
        ],
      },
    };
    const actual = lib.csdl2openapi(csdl, { diagram: true });
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths[path].get.parameters,
      expected.paths[path].get.parameters,
      "complex function parameters"
    );
    assert.deepStrictEqual(
      actual.paths["/funO"].get.parameters,
      expected.paths["/funO"].get.parameters,
      "optional function parameters"
    );
    assert.deepStrictEqual(
      actual.paths[path].get.tags,
      expected.paths[path].get.tags,
      "function tags"
    );
  });

  test("function with @ parameter aliases", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [{ $Namespace: "Org.OData.Core.V1", $Alias: "Core" }],
        },
      },
      $EntityContainer: "model.Container",
      model: {
        $Alias: "this",
        FavoritePhotos: [
          {
            $Kind: "Function",
            $Parameter: [
              {
                $Name: "SKIP",
                $Type: "Edm.Date",
                $Collection: true,
                "@Core.Description": "Dates to be skipped",
              },
              {
                $Name: "filter",
                "@Core.Description": "Boolean expression to filter the result",
              },
            ],
            $ReturnType: {},
          },
        ],
        Container: {
          fav: { $Function: "this.FavoritePhotos" },
        },
      },
    };
    const expected = {
      paths: {
        "/fav": {
          get: {
            parameters: [
              {
                name: "@SKIP",
                in: "query",
                required: true,
                description:
                  "Dates to be skipped  \nThis is a URL-encoded JSON array with items of type Edm.Date, see [Complex and Collection Literals](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part2-url-conventions.html#sec_ComplexandCollectionLiterals)",
                schema: { type: "string" },
                example: "[]",
              },
              {
                name: "@filter",
                in: "query",
                required: true,
                schema: { type: "string", pattern: "^'([^']|'')*'$" },
                description:
                  "Boolean expression to filter the result  \nString value needs to be enclosed in single quotes",
              },
            ],
            summary: "Invokes function FavoritePhotos",
            tags: ["Service Operations"],
          },
        },
      },
    };
    const actual = lib.csdl2openapi(csdl, { diagram: true });
    delete actual.paths["/$batch"];
    delete actual.paths["/fav"].get.responses;
    assert.deepStrictEqual(actual.paths, expected.paths);
  });

  test("return type with facets", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        fun: [
          { $Kind: "Function", $ReturnType: { $MaxLength: 20 } },
          {
            $Kind: "Function",
            $Parameter: [{ $Name: "in" }],
            $ReturnType: { $Collection: true, $MaxLength: 20 },
          },
        ],
        Container: { fun: { $Function: "this.fun" } },
      },
    };
    const expected = {
      paths: {
        "/fun()": {
          get: {
            summary: "Invokes function fun",
            tags: ["Service Operations"],
            parameters: [],
            responses: {
              200: {
                description: "Success",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        value: {
                          type: "string",
                          maxLength: 20,
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/fun(in={in})": {
          get: {
            summary: "Invokes function fun",
            tags: ["Service Operations"],
            parameters: [
              {
                required: true,
                in: "path",
                name: "in",
                description:
                  "String value needs to be enclosed in single quotes",
                schema: {
                  type: "string",
                  pattern: "^'([^']|'')*'$",
                },
              },
            ],
            responses: {
              200: {
                description: "Success",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      title: "Collection of String",
                      properties: {
                        "@odata.count": {
                          $ref: "#/components/schemas/count",
                        },
                        value: {
                          type: "array",
                          items: {
                            type: "string",
                            maxLength: 20,
                          },
                        },
                        "@odata.nextLink": {
                          type: "string",
                          format: "uri",
                          description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, { odataVersion: "4.0" });
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/fun()"].get.responses[200],
      expected.paths["/fun()"].get.responses[200],
      "fun"
    );
    assert.deepStrictEqual(
      actual.paths["/fun(in={in})"].get.responses[200],
      expected.paths["/fun(in={in})"].get.responses[200],
      "fun(in)"
    );
  });

  test("delta link, no $batch", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capa" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        ET: { $Kind: "EntityType", $Key: ["key"], key: {} },
        Container: {
          Set: {
            $Type: "this.ET",
            $Collection: true,
            "@Capa.ChangeTracking": { Supported: true },
          },
          "@Capa.BatchSupported": false,
        },
      },
    };
    const expected = {
      paths: {
        "/Set": {
          get: {},
          post: {},
        },
        "/Set('{key}')": { get: {}, patch: {}, delete: {} },
      },
    };
    const expectedGetResponseProperties = {
      "@odata.count": {
        $ref: "#/components/schemas/count",
      },
      value: {
        type: "array",
        items: {
          $ref: "#/components/schemas/this.ET",
          //TODO:delta
        },
      },
      "@odata.nextLink": {
        type: "string",
        format: "uri",
        description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
      },
      "@odata.deltaLink": {
        example:
          "/service-root/Set?$deltatoken=opaque server-generated token for fetching the delta",
        type: "string",
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/Set"].get.responses[200].content["application/json"].schema
        .properties,
      expectedGetResponseProperties,
      "get list with delta"
    );
  });

  test("nextLink in collection response", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        ET: { $Kind: "EntityType", $Key: ["key"], key: {} },
        Container: { Set: { $Type: "this.ET", $Collection: true } },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    const listProps = openapi.paths["/Set"].get.responses[200].content["application/json"].schema.properties;
    assert.ok("@odata.nextLink" in listProps, "collection response should have @odata.nextLink");
    assert.deepStrictEqual(listProps["@odata.nextLink"], {
      type: "string",
      format: "uri",
      description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
    });
    assert.ok(!("@nextLink" in listProps), "must not emit bare @nextLink");
    assert.ok(!("@odata.nextLink" in (openapi.paths["/Set('{key}')"].get.responses[200].content["application/json"].schema.properties ?? {})),
      "by-key response must not have @odata.nextLink");

    const v40 = lib.csdl2openapi(csdl, { odataVersion: "4.0" });
    const v40Props = v40.paths["/Set"].get.responses[200].content["application/json"].schema.properties;
    assert.ok("@odata.nextLink" in v40Props, "v4.0 should also have @odata.nextLink");
    assert.ok(!("@nextLink" in v40Props), "v4.0 must not emit bare @nextLink");
  });

  test("@odata.count in collection response regardless of OData version", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        ET: { $Kind: "EntityType", $Key: ["key"], key: {} },
        Container: { Set: { $Type: "this.ET", $Collection: true } },
      },
    };
    for (const odataVersion of [undefined, "4.0", "4.01"]) {
      const openapi = lib.csdl2openapi(csdl, odataVersion ? { odataVersion } : {});
      const props = openapi.paths["/Set"].get.responses[200].content["application/json"].schema.properties;
      const label = odataVersion ?? "default";
      assert.ok("@odata.count" in props, `${label}: collection response must use @odata.count`);
      assert.ok(!("@count" in props), `${label}: must not emit bare @count`);
    }
  });

  test("@odata.count on nav-property expansion regardless of OData version", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        ET: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          nav: { $Kind: "NavigationProperty", $Type: "this.ET", $Collection: true },
        },
        Container: { Set: { $Type: "this.ET", $Collection: true } },
      },
    };
    for (const odataVersion of [undefined, "4.0", "4.01"]) {
      const openapi = lib.csdl2openapi(csdl, odataVersion ? { odataVersion } : {});
      const entitySchema = openapi.components.schemas["this.ET"].properties;
      const label = odataVersion ?? "default";
      assert.ok("nav@odata.count" in entitySchema, `${label}: nav-property expansion must use nav@odata.count`);
      assert.ok(!("nav@count" in entitySchema), `${label}: must not emit bare nav@count`);
    }
  });

  test("entity set and singleton with non-existing type", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        Container: {
          things: { $Type: "self.type_does_not_exist", $Collection: true },
          single: { $Type: "self.type_does_not_exist" },
        },
      },
    };
    const expected = {
      paths: {
        "/things": {
          get: {
            summary: "Retrieves a list of things.",
            tags: ["things"],
            parameters: [
              { $ref: "#/components/parameters/top" },
              { $ref: "#/components/parameters/skip" },
              { $ref: "#/components/parameters/search" },
              {
                in: "query",
                name: "$filter",
                schema: { type: "string" },
                description:
                  "Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)",
              },
              { $ref: "#/components/parameters/count" },
            ],
            responses: {
              200: {
                description: "Retrieved things",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      title: "Collection of type_does_not_exist",
                      properties: {
                        "@odata.count": {
                          $ref: "#/components/schemas/count",
                        },
                        value: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/undefined.type_does_not_exist",
                          },
                        },
                        "@odata.nextLink": {
                          type: "string",
                          format: "uri",
                          description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
          post: {
            summary: "Creates a single thing.",
            tags: ["things"],
            requestBody: {
              description: "New thing",
              required: true,
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/undefined.type_does_not_exist-create",
                  },
                },
              },
            },
            responses: {
              201: {
                description: "Created thing",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/undefined.type_does_not_exist",
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/single": {
          get: {
            summary: "Retrieves single.",
            tags: ["single"],
            parameters: [],
            responses: {
              200: {
                description: "Retrieved single",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/undefined.type_does_not_exist",
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
          patch: {
            summary: "Changes single.",
            tags: ["single"],
            requestBody: {
              description: "New property values",
              required: true,
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/undefined.type_does_not_exist-update",
                  },
                },
              },
            },
            responses: {
              204: {
                description: "Success",
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/things"].get,
      expected.paths["/things"].get,
      "GET set"
    );
    assert.deepStrictEqual(
      actual.paths["/things"].post,
      expected.paths["/things"].post,
      "POST set"
    );
    assert.deepStrictEqual(
      actual.paths["/single"].get,
      expected.paths["/single"].get,
      "GET single"
    );
    assert.deepStrictEqual(
      actual.paths["/single"].patch,
      expected.paths["/single"].patch,
      "PATCH single"
    );
  });

  test("inheritance", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        base: {
          $Kind: "EntityType",
          $Abstract: true,
          baseProp: {},
          baseNav: {
            $Kind: "NavigationProperty",
            $Type: "this.other",
            $ContainsTarget: true,
          },
        },
        derived: {
          $Kind: "EntityType",
          $BaseType: "this.base",
          $Key: ["key"],
          key: {},
          derivedProp: {},
          derivedNav: { $Kind: "NavigationProperty", $Type: "this.other" },
        },
        Container: {
          set: { $Type: "this.derived", $Collection: true },
        },
      },
    };
    const expected = {
      paths: {
        "/set": {
          get: {
            summary: "Retrieves a list of set.",
            tags: ["set"],
            parameters: [
              { $ref: "#/components/parameters/top" },
              { $ref: "#/components/parameters/skip" },
              { $ref: "#/components/parameters/search" },
              {
                in: "query",
                name: "$filter",
                schema: { type: "string" },
                description:
                  "Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)",
              },
              { $ref: "#/components/parameters/count" },
              {
                in: "query",
                name: "$orderby",
                description:
                  "Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: [
                      "baseProp",
                      "baseProp desc",
                      "key",
                      "key desc",
                      "derivedProp",
                      "derivedProp desc",
                    ],
                  },
                },
              },
              {
                in: "query",
                name: "$select",
                description:
                  "Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["baseProp", "key", "derivedProp"],
                  },
                },
              },
              {
                in: "query",
                name: "$expand",
                description:
                  "The value of $expand query option is a comma-separated list of navigation property names, \
stream property names, or $value indicating the stream content of a media-entity. \
The corresponding related entities and stream values will be represented inline, \
see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["*", "baseNav", "derivedNav"],
                  },
                },
              },
            ],
            responses: {
              200: {
                description: "Retrieved set",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      title: "Collection of derived",
                      properties: {
                        "@odata.count": {
                          $ref: "#/components/schemas/count",
                        },
                        value: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/this.derived",
                          },
                        },
                        "@odata.nextLink": {
                          type: "string",
                          format: "uri",
                          description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
          post: {
            summary: "Adds new entity to set",
            tags: ["set"],
            requestBody: {
              description: "New entity",
              required: true,
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/this.derived",
                  },
                },
              },
            },
            responses: {
              201: {
                description: "Created entity",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/undefined.type_does_not_exist",
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/set('{key}')": {
          get: {},
          patch: {},
          delete: {},
        },
        "/set('{key}')/baseNav": {
          get: {},
          patch: {},
        },
        "/set('{key}')/derivedNav": {
          get: {},
        },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/set"].get,
      expected.paths["/set"].get,
      "GET set"
    );
  });

  test("navigation property in complex type", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        source: {
          $Kind: "EntityType",
          $Key: ["s_id"],
          s_id: {},
          complexProp: { $Type: "this.complex", $Collection: true },
        },
        complex: {
          $Kind: "ComplexType",
          primProp: {},
          navProp: {
            $Kind: "NavigationProperty",
            $Type: "this.target",
            $Collection: true,
          },
        },
        target: {
          $Kind: "EntityType",
          $BaseType: "this.base",
          $Key: ["t_id"],
          t_id: {},
        },
        Container: {
          sources: { $Type: "this.source", $Collection: true },
          targets: { $Type: "this.target", $Collection: true },
        },
      },
    };
    const expected = {
      paths: {
        "/sources": {
          get: {
            summary: "Retrieves a list of sources.",
            tags: ["sources"],
            parameters: [
              { $ref: "#/components/parameters/top" },
              { $ref: "#/components/parameters/skip" },
              { $ref: "#/components/parameters/search" },
              {
                in: "query",
                name: "$filter",
                schema: { type: "string" },
                description:
                  "Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)",
              },
              { $ref: "#/components/parameters/count" },
              {
                in: "query",
                name: "$orderby",
                description:
                  "Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: [
                      "s_id",
                      "s_id desc",
                      "complexProp/primProp",
                      "complexProp/primProp desc",
                    ],
                  },
                },
              },
              {
                in: "query",
                name: "$select",
                description:
                  "Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["s_id", "complexProp"],
                  },
                },
              },
              {
                in: "query",
                name: "$expand",
                description:
                  "The value of $expand query option is a comma-separated list of navigation property names, \
stream property names, or $value indicating the stream content of a media-entity. \
The corresponding related entities and stream values will be represented inline, \
see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["*", "complexProp/navProp"],
                  },
                },
              },
            ],
            responses: {
              200: {
                description: "Retrieved sources",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      title: "Collection of source",
                      properties: {
                        "@odata.count": {
                          $ref: "#/components/schemas/count",
                        },
                        value: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/this.source",
                          },
                        },
                        "@odata.nextLink": {
                          type: "string",
                          format: "uri",
                          description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
          post: {
            summary: "Adds new entity to set",
            tags: ["set"],
            requestBody: {
              description: "New entity",
              required: true,
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/this.derived",
                  },
                },
              },
            },
            responses: {
              201: {
                description: "Created entity",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/undefined.type_does_not_exist",
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/sources('{s_id}')": {
          get: {},
          patch: {},
          delete: {},
        },
        "/targets": {
          get: {},
          post: {},
        },
        "/targets('{t_id}')": {
          get: {},
          patch: {},
          delete: {},
        },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/sources"].get,
      expected.paths["/sources"].get,
      "GET sources"
    );
  });

  test("key aliases", () => {
    const csdl = {
      $EntityContainer: "this.Container",
      this: {
        Category: {
          $Kind: "EntityType",
          $Key: [{ EntityInfoID: "Info/ID" }],
          Info: { $Type: "this.EntityInfo" },
          Name: { $Nullable: true },
        },
        EntityInfo: {
          $Kind: "ComplexType",
          ID: { $Type: "Edm.Int32" },
          Created: { $Type: "Edm.DateTimeOffset" },
        },
        Container: {
          $Kind: "EntityContainer",
          Categories: { $Type: "this.Category", $Collection: true },
        },
      },
    };
    const expected = {
      paths: {
        "/Categories": {
          get: {
            summary: "Retrieves a list of categories.",
            tags: ["Categories"],
            parameters: [
              { $ref: "#/components/parameters/top" },
              { $ref: "#/components/parameters/skip" },
              { $ref: "#/components/parameters/search" },
              {
                in: "query",
                name: "$filter",
                schema: { type: "string" },
                description:
                  "Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)",
              },
              { $ref: "#/components/parameters/count" },
              {
                in: "query",
                name: "$orderby",
                description:
                  "Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: [
                      "Info/ID",
                      "Info/ID desc",
                      "Info/Created",
                      "Info/Created desc",
                      "Name",
                      "Name desc",
                    ],
                  },
                },
              },
              {
                in: "query",
                name: "$select",
                description:
                  "Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["Info", "Name"],
                  },
                },
              },
            ],
            responses: {
              200: {
                description: "Retrieved categories",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      title: "Collection of Category",
                      properties: {
                        "@odata.count": {
                          $ref: "#/components/schemas/count",
                        },
                        value: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/this.Category",
                          },
                        },
                        "@odata.nextLink": {
                          type: "string",
                          format: "uri",
                          description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
          post: {
            summary: "Adds new entity to set",
            tags: ["set"],
            requestBody: {
              description: "New entity",
              required: true,
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/this.derived",
                  },
                },
              },
            },
            responses: {
              201: {
                description: "Created entity",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/undefined.type_does_not_exist",
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/Categories({EntityInfoID})": {
          get: {},
          patch: {},
          delete: {},
        },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/Categories"].get,
      expected.paths["/Categories"].get,
      "GET Categories"
    );
  });

  test("FilterRestrictions, NavigationRestrictions, SearchRestrictions, and SortRestrictions", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Core.V1", $Alias: "Core" },
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        thing: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          one: { $DefaultValue: "def" },
          two: {},
          nav: {
            $Type: "this.thing",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        Container: {
          things: {
            $Type: "this.thing",
            $Collection: true,
            "@Capabilities.FilterRestrictions": {
              "@Core.Description": "Filtering has some restrictions here.",
              RequiredProperties: ["two"],
            },
            "@Capabilities.NavigationRestrictions": {
              RestrictedProperties: [
                {
                  NavigationProperty: "nav",
                  Navigability: "Single",
                },
              ],
            },
            "@Capabilities.SearchRestrictions": {
              "@Core.Description": "Searching has some restrictions here.",
              Searchable: true,
            },
            "@Capabilities.SortRestrictions": {
              "@Core.Description": "Sorting has some restrictions here.",
              NonSortableProperties: ["one"],
            },
          },
        },
      },
    };
    const expected = {
      paths: {
        "/things": {
          get: {
            summary: "Retrieves a list of things.",
            tags: ["things"],
            parameters: [
              { $ref: "#/components/parameters/top" },
              { $ref: "#/components/parameters/skip" },
              {
                in: "query",
                name: "$search",
                schema: { type: "string" },
                description: "Searching has some restrictions here.",
              },
              {
                in: "query",
                name: "$filter",
                schema: { type: "string" },
                description:
                  "Filtering has some restrictions here.\n\nRequired filter properties:\n- two",
              },
              { $ref: "#/components/parameters/count" },
              {
                in: "query",
                name: "$orderby",
                description: "Sorting has some restrictions here.",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["key", "key desc", "two", "two desc"],
                  },
                },
              },
              {
                in: "query",
                name: "$select",
                description:
                  "Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["key", "one", "two"],
                  },
                },
              },
              {
                in: "query",
                name: "$expand",
                description:
                  "The value of $expand query option is a comma-separated list of navigation property names, \
stream property names, or $value indicating the stream content of a media-entity. \
The corresponding related entities and stream values will be represented inline, \
see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["*", "nav"],
                  },
                },
              },
            ],
            responses: {
              200: {
                description: "Retrieved things",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      title: "Collection of thing",
                      properties: {
                        "@odata.count": {
                          $ref: "#/components/schemas/count",
                        },
                        value: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/this.thing",
                          },
                        },
                        "@odata.nextLink": {
                          type: "string",
                          format: "uri",
                          description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
          post: {},
        },
        "/things('{key}')": {
          get: {},
          patch: {},
          delete: {},
        },
        "/things('{key}')/nav": {
          get: {},
          patch: {},
        },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/things"].get,
      expected.paths["/things"].get,
      "GET things"
    );
    assert.deepStrictEqual(
      actual.components.schemas["this.thing"].properties.one,
      { type: "string", default: "def" },
      "Property with default value"
    );
  });

  test("ExpandRestrictions", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Core.V1", $Alias: "Core" },
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        root: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          one: {},
          two: {},
          nav: {
            $Type: "this.child",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
          no_expand: {
            $Type: "this.child",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        child: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          one: {},
          two: {},
          nav: {
            $Type: "this.grandchild",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
          no_expand: {
            $Type: "this.grandchild",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        grandchild: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
        },
        Container: {
          roots: {
            $Type: "this.root",
            $Collection: true,
            "@Capabilities.ExpandRestrictions": {
              "@Core.Description": "Expanding has some restrictions here.",
              NonExpandableProperties: [
                "no_expand",
                "nav/no_expand",
                "no_expand/no_expand",
              ],
            },
          },
        },
      },
    };
    const expectedExpands = {
      "/roots": ["*", "nav"],
      "/roots('{key}')": ["*", "nav"],
      "/roots('{key}')/nav": ["*", "nav"],
      "/roots('{key}')/no_expand": ["*", "nav"],
    };

    const actual = lib.csdl2openapi(csdl, {});

    const actualExpands = {};
    for (const [path, item] of Object.entries(actual.paths)) {
      const expand =
        item.get &&
        item.get.parameters &&
        item.get.parameters.find((param) => param.name === "$expand");
      if (expand) {
        actualExpands[path] = expand.schema.items.enum;
      }
    }
    assert.deepStrictEqual(actualExpands, expectedExpands, "expands");
    assert.strictEqual(
      actual.paths["/roots"].get.parameters.find(
        (item) => item.name == "$expand"
      ).description,
      "Expanding has some restrictions here.",
      "expand description"
    );
  });

  test("NonExpandableProperties of an entity set apply when reached via navigation", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        Book: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: {},
          chapters: {
            $Type: "this.Chapter",
            $Kind: "NavigationProperty",
            $Collection: true,
          },
        },
        Chapter: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: {},
          pages: {
            $Type: "this.Page",
            $Kind: "NavigationProperty",
            $Collection: true,
          },
          notes: {
            $Type: "this.Page",
            $Kind: "NavigationProperty",
            $Collection: true,
          },
        },
        Page: { $Kind: "EntityType", $Key: ["ID"], ID: {} },
        Container: {
          Books: {
            $Type: "this.Book",
            $Collection: true,
            $NavigationPropertyBinding: { chapters: "Chapters" },
          },
          Chapters: {
            $Type: "this.Chapter",
            $Collection: true,
            "@Capabilities.ExpandRestrictions": {
              NonExpandableProperties: ["pages"],
            },
            $NavigationPropertyBinding: { pages: "Pages", notes: "Pages" },
          },
          Pages: { $Type: "this.Page", $Collection: true },
        },
      },
    };

    const actual = lib.csdl2openapi(csdl, {});

    const expandOf = (path) =>
      actual.paths[path].get.parameters.find((param) => param.name === "$expand")
        .schema.items.enum;
    assert.deepStrictEqual(expandOf("/Chapters"), ["*", "notes"], "entity set path");
    assert.deepStrictEqual(expandOf("/Books('{ID}')/chapters"), ["*", "notes"], "navigation path");
  });

  test("NonExpandableProperties apply when navigating to the same entity set", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        Employee: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: {},
          manager: {
            $Type: "this.Employee",
            $Kind: "NavigationProperty",
          },
          reports: {
            $Type: "this.Employee",
            $Kind: "NavigationProperty",
            $Collection: true,
          },
        },
        Container: {
          Employees: {
            $Type: "this.Employee",
            $Collection: true,
            $NavigationPropertyBinding: {
              manager: "Employees",
              reports: "Employees",
            },
            "@Capabilities.ExpandRestrictions": {
              NonExpandableProperties: ["reports"],
            },
          },
        },
      },
    };

    const actual = lib.csdl2openapi(csdl, {});
    const expandOf = (path) =>
      actual.paths[path].get.parameters.find((param) => param.name === "$expand")
        .schema.items.enum;

    assert.deepStrictEqual(expandOf("/Employees"), ["*", "manager"], "entity set path");
    assert.deepStrictEqual(expandOf("/Employees('{ID}')"), ["*", "manager"], "entity key path");
    assert.deepStrictEqual(expandOf("/Employees('{ID}')/manager"), ["*", "manager"], "self-navigation path");
  });

  test("non-expandable properties excluded from schema", () => {
    const csdl = require('./data/non-expandable.json');
    const actual = lib.csdl2openapi(csdl, {});
    const pagesSchema = actual.components.schemas['CatalogService.Pages'];

    assert.strictEqual(Object.hasOwn(pagesSchema.properties, 'parent'), false, 'parent navigation property should be excluded from schema');
    assert.strictEqual(Object.hasOwn(pagesSchema.properties, 'parent_ID'), true, 'parent_ID foreign key should be included in schema');
    assert.strictEqual(Object.hasOwn(pagesSchema.properties, 'number'), true, 'number property should be included in schema');
  });

  test("Default Namespace", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "com.sap.vocabularies.Common.v1", $Alias: "Common" },
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
            { $Namespace: "Org.OData.Core.V1", $Alias: "Core" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        "@Core.DefaultNamespace": true,
        root: {
          "@Common.Label": "First",
          "@Core.Description": "The first thingy",
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          other: { $Kind: "NavigationProperty", $Type: "this.other" },
        },
        other: {
          "@Common.Label": "Second",
          "@Core.Description": "The second thingy",
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
        },
        act: [
          {
            $Kind: "Action",
            $Parameter: [{ $Name: "in", $Type: "this.root" }],
            $ReturnType: { $Type: "this.root" },
          },
          {
            $Kind: "Action",
            $IsBound: true,
            $Parameter: [{ $Name: "in", $Type: "this.root" }],
          },
          {
            $Kind: "Action",
            $IsBound: true,
            $Parameter: [
              { $Name: "in", $Type: "this.root", $Collection: true },
              { $Name: "other" },
            ],
          },
        ],
        func: [
          {
            $Kind: "Function",
            $IsBound: true,
            $Parameter: [{ $Name: "in", $Type: "this.root" }],
            $ReturnType: {},
          },
          {
            $Kind: "Function",
            $IsBound: true,
            $Parameter: [
              { $Name: "in", $Type: "this.root", $Collection: true },
            ],
            $ReturnType: {},
          },
        ],
        Container: {
          "@Capabilities.KeyAsSegmentSupported": true,
          roots: {
            $Type: "this.root",
            $Collection: true,
            $NavigationPropertyBinding: {
              other: "others",
            },
          },
          others: {
            $Type: "this.other",
            $Collection: true,
          },
          act: { $Action: "this.act" },
        },
        $Annotations: {
          "this.act": {
            "@Core.Description":
              "Annotations targeting all overloads are currently ignored",
          },
          "this.act(Collection(this.root))": {
            "@Core.Description": "Act!",
          },
        },
      },
    };

    const expected = {
      paths: {
        "/$batch": { post: {} },
        "/act": { post: {} },
        "/roots": { get: {}, post: {} },
        "/roots/act": {
          post: {
            summary: "Act!",
            tags: ["First"],
            requestBody: {
              description: "Action parameters",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { other: { type: "string" } },
                  },
                },
              },
            },
            responses: {
              204: {
                description: "Success",
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
        },
        "/roots/func": { get: {} },
        "/roots/{key}": { get: {}, patch: {}, delete: {} },
        "/roots/{key}/act": { post: {} },
        "/roots/{key}/func": { get: {} },
        "/roots/{key}/other": { get: {} },
        "/others": { get: {}, post: {} },
        "/others/{key}": { get: {}, patch: {}, delete: {} },
      },
    };

    const actual = lib.csdl2openapi(csdl, { diagram: true });

    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/act"].post,
      expected.paths["/roots/act"].post,
      "POST /roots/act"
    );
    assert.deepStrictEqual(
      actual.info.description.split("\n"),
      [
        "Use the Core.LongDescription or Core.Description annotation on your CDS service to provide a meaningful description.",
        "",
        "### Entity Data Model",
        "[![ER Diagram](https://app.yuml.me/diagram/v1/class/plain/%5Broot%7Bbg%3Alightslategray%7D%5D%2C%5Broot%5D-%3E%5Bother%5D%2C%5Bother%7Bbg%3Alightslategray%7D%5D%2C%5Bact%7Bbg%3Alawngreen%7D%5D-%3E%5Broot%5D%2C%5Bact%7Bbg%3Alawngreen%7D%5Din-%3E%5Broot%5D%2C%5Bothers%E2%80%8C%7Bbg%3Alawngreen%7D%5D%2B%2B-*%3E%5Bother%5D%2C%5Broots%E2%80%8C%7Bbg%3Alawngreen%7D%5D%2B%2B-*%3E%5Broot%5D.svg)](https://app.yuml.me/diagram/v1/class/plain/%5Broot%7Bbg%3Alightslategray%7D%5D%2C%5Broot%5D-%3E%5Bother%5D%2C%5Bother%7Bbg%3Alightslategray%7D%5D%2C%5Bact%7Bbg%3Alawngreen%7D%5D-%3E%5Broot%5D%2C%5Bact%7Bbg%3Alawngreen%7D%5Din-%3E%5Broot%5D%2C%5Bothers%E2%80%8C%7Bbg%3Alawngreen%7D%5D%2B%2B-*%3E%5Bother%5D%2C%5Broots%E2%80%8C%7Bbg%3Alawngreen%7D%5D%2B%2B-*%3E%5Broot%5D.svg)",
        "",
        "#### Legend",
        "<a href=\"https://app.yuml.me/diagram/v1/class/plain/%40direction%20LR%0A%5BExternal.Type%7Bbg%3Awhitesmoke%7D%5D-%5BComplexType%5D-%5BEntityType%7Bbg%3Alightslategray%7D%5D-%5BEntitySet%2FSingleton%2FOperation%7Bbg%3Alawngreen%7D%5D.svg\"><img src=\"https://app.yuml.me/diagram/v1/class/plain/%40direction%20LR%0A%5BExternal.Type%7Bbg%3Awhitesmoke%7D%5D-%5BComplexType%5D-%5BEntityType%7Bbg%3Alightslategray%7D%5D-%5BEntitySet%2FSingleton%2FOperation%7Bbg%3Alawngreen%7D%5D.svg\" width=\"450\"></a>",
      ],
      "diagram"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/func"].get.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots"].get.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots"].post.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/{key}"].get.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/{key}"].patch.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/{key}"].delete.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/{key}/act"].post.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/{key}/func"].get.tags,
      ["First"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.paths["/roots/{key}/other"].get.tags,
      ["First", "Second"],
      "operation tag"
    );
    assert.deepStrictEqual(
      actual.tags,
      [
        { name: "First", description: "The first thingy" },
        { name: "Second", description: "The second thingy" },
      ],
      "global tags"
    );
  });

  test("Deep update on container level", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        root: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          one: {},
          two: {},
          children: {
            $Type: "this.child",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
            $Collection: true,
          },
        },
        child: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          one: {},
          two: {},
          nav: {
            $Type: "this.grandchild",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        grandchild: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          one: {},
          two: {},
        },
        Container: {
          "@Capabilities.KeyAsSegmentSupported": true,
          "@Capabilities.DeepUpdateSupport": { Supported: true },
          roots: {
            $Type: "this.root",
            $Collection: true,
          },
        },
      },
    };

    const expected = {
      paths: {
        "/$batch": { post: {} },
        "/roots": { get: {}, post: {} },
        "/roots/{key}": { get: {}, patch: {}, delete: {} },
        "/roots/{key}/children": { get: {}, post: {} },
        "/roots/{key}/children/{key_1}": { get: {}, patch: {}, delete: {} },
        "/roots/{key}/children/{key_1}/nav": { get: {}, patch: {} },
      },
      components: {
        schemas: {
          "this.root-update": {
            type: "object",
            title: "root (for update)",
            properties: {
              one: { type: "string" },
              two: { type: "string" },
              children: {
                type: "array",
                items: { $ref: "#/components/schemas/this.child-create" },
              },
            },
          },
          "this.child-update": {
            type: "object",
            title: "child (for update)",
            properties: {
              one: { type: "string" },
              two: { type: "string" },
              nav: { $ref: "#/components/schemas/this.grandchild-create" },
            },
          },
        },
      },
    };

    const actual = lib.csdl2openapi(csdl, {});

    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );

    //TODO: check components
    assert.deepStrictEqual(
      actual.components.schemas["this.root-update"],
      expected.components.schemas["this.root-update"],
      "root update structure"
    );
    assert.deepStrictEqual(
      actual.components.schemas["this.child-update"],
      expected.components.schemas["this.child-update"],
      "child update structure"
    );
  });

  test("Unknown authorization type", () => {
    const csdl = {
      $Version: "4.0",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Authorization.V1", $Alias: "Auth" },
          ],
        },
      },
      "auth.example": {
        $Alias: "self",
        Person: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: {},
          Name: {
            $Nullable: true,
          },
        },
        Container: {
          $Kind: "EntityContainer",
          People: {
            $Collection: true,
            $Type: "self.Person",
          },
          "@Auth.Authorizations": [
            {
              "@odata.type": "foo",
              Name: "should-be-ignored",
              Description: "Unknown Authentication Scheme",
              KeyName: "x-api-key",
              Location: "Header",
            },
            {
              "@odata.type":
                "https://oasis-tcs.github.io/odata-vocabularies/vocabularies/Org.OData.Authorization.V1.xml#Auth.ApiKey",
              Name: "api_key",
              Description: "Authentication via API key",
              KeyName: "x-api-key",
              Location: "Header",
            },
          ],
        },
      },
      $EntityContainer: "auth.example.Container",
    };

    const actual = lib.csdl2openapi(csdl, {});

    assert.deepStrictEqual(
      actual.components.securitySchemes,
      {
        api_key: {
          description: "Authentication via API key",
          type: "apiKey",
          name: "x-api-key",
          in: "header",
        },
      },
      "security schemes"
    );
  });

  test("various types and fishy annotations", () => {
    const csdl = {
      $EntityContainer: "typeExamples.Container",
      typeExamples: {
        Container: {
          set: { $Type: "typeExamples.single", $Collection: true },
          unknown: { $Kind: "unknown" },
        },
        single: {
          $Kind: "EntityType",
          withMaxLength: {
            $Type: "typeExamples.typeDefinitionNew",
            $MaxLength: 10,
          },
          binary: { $Type: "Edm.Binary" },
          primitive: { $Type: "Edm.PrimitiveType" },
          propertyPath: { $Type: "Edm.PropertyPath" },
          sbyte: { $Type: "Edm.SByte" },
          time: { $Type: "Edm.TimeOfDay" },
          kaputt: { $Type: "Edm.kaputt" },
          unknown: { $Type: "typeExamples.un-known" },
        },
        typeDefinitionNew: {
          $Kind: "TypeDefinition",
          $UnderlyingType: "Edm.String",
        },
        $Annotations: {
          "typeExamples.single/foo/bar": {
            /* more than two target path segments */
          },
          "typeExamples.single/foo": {
            /* invalid annotation target */
          },
          "typeExamples.not-there": {
            /* invalid annotation target */
          },
        },
      },
    };

    const openapi = lib.csdl2openapi(csdl, {});

    assert.deepStrictEqual(
      openapi.components.schemas["typeExamples.single"].properties,
      {
        withMaxLength: {
          maxLength: 10,
          allOf: [
            { $ref: "#/components/schemas/typeExamples.typeDefinitionNew" },
          ],
        },
        binary: { format: "base64url", type: "string" },
        primitive: {
          anyOf: [{ type: "boolean" }, { type: "number" }, { type: "string" }],
        },
        propertyPath: { type: "string" },
        sbyte: { type: "integer", format: "int8" },
        time: { type: "string", format: "time", example: "15:51:04" },
        kaputt: {},
        unknown: {
          $ref: "#/components/schemas/typeExamples.un-known",
        },
      },
      "MaxLength"
    );
  });

  it("preserves i18n placeholders in tag names without splitting camelCase", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [{ $Namespace: "com.sap.vocabularies.Common.v1", $Alias: "Common" }],
        },
      },
      $EntityContainer: "TestService.Container",
      TestService: {
        Container: {
          $Kind: "EntityContainer",
          Tasks: { $Collection: true, $Type: "TestService.Tasks" },
        },
        Tasks: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
        },
        $Annotations: {
          "TestService.Tasks": { "@Common.Label": "{i18n>TasksPlural}" },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.strictEqual(
      openapi.tags[0].name,
      "{i18n>TasksPlural}",
      "i18n placeholder must not be split by camelCase normalisation"
    );
    const getOp = openapi.paths["/Tasks"]?.get;
    assert.ok(getOp, "GET /Tasks operation must exist");
    assert.strictEqual(
      getOp.tags[0],
      "{i18n>TasksPlural}",
      "operation-level tag must also preserve the placeholder"
    );
  });

  it("still splits plain camelCase label into words", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [{ $Namespace: "com.sap.vocabularies.Common.v1", $Alias: "Common" }],
        },
      },
      $EntityContainer: "TestService.Container",
      TestService: {
        Container: {
          $Kind: "EntityContainer",
          Tasks: { $Collection: true, $Type: "TestService.Tasks" },
        },
        Tasks: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
        },
        $Annotations: {
          "TestService.Tasks": { "@Common.Label": "TasksPlural" },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.strictEqual(
      openapi.tags[0].name,
      "Tasks Plural",
      "plain camelCase label must still be split into words"
    );
  });

  it("preserves i18n placeholder embedded in a mixed label without splitting camelCase", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [{ $Namespace: "com.sap.vocabularies.Common.v1", $Alias: "Common" }],
        },
      },
      $EntityContainer: "TestService.Container",
      TestService: {
        Container: {
          $Kind: "EntityContainer",
          Tasks: { $Collection: true, $Type: "TestService.Tasks" },
        },
        Tasks: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
        },
        $Annotations: {
          "TestService.Tasks": { "@Common.Label": "MyService {i18n>TasksLabel}" },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.strictEqual(
      openapi.tags[0].name,
      "MyService {i18n>TasksLabel}",
      "mixed label with i18n placeholder must not be split"
    );
  });

  it("preserves multiple i18n placeholders in a label without splitting camelCase", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [{ $Namespace: "com.sap.vocabularies.Common.v1", $Alias: "Common" }],
        },
      },
      $EntityContainer: "TestService.Container",
      TestService: {
        Container: {
          $Kind: "EntityContainer",
          Tasks: { $Collection: true, $Type: "TestService.Tasks" },
        },
        Tasks: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
        },
        $Annotations: {
          "TestService.Tasks": { "@Common.Label": "{i18n>FirstLabel} and {i18n>SecondLabel}" },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    assert.strictEqual(
      openapi.tags[0].name,
      "{i18n>FirstLabel} and {i18n>SecondLabel}",
      "label with multiple i18n placeholders must not be split"
    );
  });

  it("preserves i18n placeholder in operation summary for navigation properties", () => {
    const csdl = {
      $Version: "4.01",
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "com.sap.vocabularies.Common.v1", $Alias: "Common" },
          ],
        },
      },
      $EntityContainer: "TestService.Container",
      TestService: {
        Container: {
          $Kind: "EntityContainer",
          Books: {
            $Collection: true,
            $Type: "TestService.Books",
            $ContainsTarget: true,
            $NavigationPropertyBinding: { currency: "Currencies" },
          },
          Currencies: {
            $Collection: true,
            $Type: "TestService.Currencies",
          },
        },
        Books: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
          currency: {
            $Kind: "NavigationProperty",
            $Type: "TestService.Currencies",
            $Nullable: true,
            $ContainsTarget: false,
          },
        },
        Currencies: {
          $Kind: "EntityType",
          $Key: ["code"],
          code: { $Type: "Edm.String", $MaxLength: 3 },
        },
        $Annotations: {
          "TestService.Books": { "@Common.Label": "{i18n>entity.BooksPlural}" },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    const getOp = openapi.paths["/Books({ID})/currency"]?.get;
    assert.ok(getOp, "GET /Books({ID})/currency must exist");
    assert.match(
      getOp.summary,
      /{i18n>entity\.BooksPlural}/,
      "i18n placeholder in source entity label must not be split in operation summary"
    );
  });
});

describe("Bound action path naming", () => {
  const baseCsdl = {
    $Version: "4.01",
    $Reference: {
      dummy: {
        $Include: [
          { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
        ],
      },
    },
    $EntityContainer: "TestService.Container",
    TestService: {
      Product: {
        $Kind: "EntityType",
        $Key: ["ID"],
        ID: { $Type: "Edm.Int32" },
        Name: { $Type: "Edm.String" },
      },
      Discount: [
        {
          $Kind: "Action",
          $IsBound: true,
          $Parameter: [
            { $Name: "in", $Type: "TestService.Product" },
            { $Name: "percent", $Type: "Edm.Decimal" },
          ],
          $ReturnType: { $Type: "Edm.Decimal" },
        },
      ],
      Container: {
        "@Capabilities.KeyAsSegmentSupported": true,
        Products: {
          $Type: "TestService.Product",
          $Collection: true,
        },
      },
    },
  };

  test("Fully qualified action names by default", () => {
    const csdl = JSON.parse(JSON.stringify(baseCsdl));
    const actual = lib.csdl2openapi(csdl);

    assert.ok(
      actual.paths["/Products/{ID}/TestService.Discount"],
      "Path should use fully qualified name with namespace prefix"
    );
    assert.strictEqual(
      actual.paths["/Products/{ID}/Discount"],
      undefined,
      "Path with simplified name should not exist"
    );
    assert.strictEqual(
      actual.paths["/Products/{ID}/TestService.Discount"].post.summary,
      "Invokes action Discount",
      "Action summary should be present"
    );
  });

  test("Simplified action names with shortActionPaths option", () => {
    const csdl = JSON.parse(JSON.stringify(baseCsdl));
    const actual = lib.csdl2openapi(csdl, { shortActionPaths: true });

    assert.ok(
      actual.paths["/Products/{ID}/Discount"],
      "Path should use simplified name without namespace prefix"
    );
    assert.strictEqual(
      actual.paths["/Products/{ID}/TestService.Discount"],
      undefined,
      "Path with namespace prefix should not exist"
    );
    assert.strictEqual(
      actual.paths["/Products/{ID}/Discount"].post.summary,
      "Invokes action Discount",
      "Action summary should be present"
    );
  });

  test("Simplified names with DefaultNamespace even without shortActionPaths", () => {
    const csdl = JSON.parse(JSON.stringify(baseCsdl));
    csdl.$Reference.dummy.$Include.push({
      $Namespace: "Org.OData.Core.V1",
      $Alias: "Core",
    });
    csdl.TestService["@Core.DefaultNamespace"] = true;

    const actual = lib.csdl2openapi(csdl);

    assert.ok(
      actual.paths["/Products/{ID}/Discount"],
      "Path should use simplified name when DefaultNamespace is true"
    );
    assert.strictEqual(
      actual.paths["/Products/{ID}/TestService.Discount"],
      undefined,
      "Path with namespace prefix should not exist with DefaultNamespace"
    );
  });
});

it("AllowedValues on various Edm types", () => {
  const csdl = {
    $Reference: {
      dummy: {
        $Include: [
          { $Namespace: "Org.OData.Validation.V1", $Alias: "Validation" },
        ],
      },
    },
    $EntityContainer: "typeExamples.Container",
    typeExamples: {
      Container: {
        sing: { $Type: "typeExamples.single" },
      },
      single: {
        $Kind: "EntityType",
        string: {},
        int32: { $Type: "Edm.Int32" },
        decfloat34: {
          $Type: "Edm.Decimal",
          $Precision: 34,
          $Scale: "floating",
        },
        primitive: { $Type: "Edm.PrimitiveType" },
        time: { $Type: "Edm.TimeOfDay" },
      },
      typeDefinition: {
        $Kind: "TypeDefinition",
        $UnderlyingType: "Edm.String",
      },
      $Annotations: {
        "typeExamples.single/string": {
          "@Validation.AllowedValues": [{ Value: "one" }, { Value: "two" }],
        },
        "typeExamples.single/int32": {
          "@Validation.AllowedValues": [{ Value: 1 }, { Value: 2 }],
        },
        "typeExamples.single/decfloat34": {
          "@Validation.AllowedValues": [{ Value: 10 }, { Value: 20 }],
        },
        "typeExamples.single/primitive": {
          "@Validation.AllowedValues": [
            { Value: true },
            { Value: 1 },
            { Value: "yes" },
          ],
        },
        "typeExamples.single/time": {
          "@Validation.AllowedValues": [
            { Value: "10:00:00" },
            { Value: "20:00:00" },
          ],
        },
      },
    },
  };

  const messages = [];
  const openapi = lib.csdl2openapi(csdl, { messages });

  assert.deepStrictEqual(
    openapi.components.schemas["typeExamples.single"].properties,
    {
      string: { type: "string", enum: ["one", "two"] },
      int32: { format: "int32", type: "integer", enum: [1, 2] },
      decfloat34: {
        anyOf: [{ format: "decimal", type: "number" }, { type: "string" }],
        example: 0,
        "x-sap-precision": 34,
        enum: [10, 20],
      },
      primitive: {
        anyOf: [{ type: "boolean" }, { type: "number" }, { type: "string" }],
        enum: [true, 1, "yes"],
      },
      time: {
        type: "string",
        format: "time",
        example: "15:51:04",
        enum: ["10:00:00", "20:00:00"],
      },
    },
    "Properties"
  );

  assert.deepStrictEqual(messages, [], "messages");
});

it("Minimum and Maximum on plain integer and float types (non-anyOf schemas)", () => {
  const csdl = {
    $Reference: {
      dummy: {
        $Include: [
          { $Namespace: "Org.OData.Validation.V1", $Alias: "Validation" },
        ],
      },
    },
    $EntityContainer: "svc.Container",
    svc: {
      Container: { sing: { $Type: "svc.entity" } },
      entity: {
        $Kind: "EntityType",
        int32: { $Type: "Edm.Int32" },
        int16: { $Type: "Edm.Int16" },
        sbyte: { $Type: "Edm.SByte" },
        byte: { $Type: "Edm.Byte" },
        single: { $Type: "Edm.Single" },
        int32ExclusiveMin: { $Type: "Edm.Int32" },
        int32ExclusiveMax: { $Type: "Edm.Int32" },
      },
      $Annotations: {
        "svc.entity/int32": {
          "@Validation.Minimum": 1,
          "@Validation.Maximum": 500,
        },
        "svc.entity/int16": {
          "@Validation.Minimum": 0,
          "@Validation.Maximum": 100,
        },
        "svc.entity/sbyte": {
          "@Validation.Minimum": -128,
          "@Validation.Maximum": 127,
        },
        "svc.entity/byte": {
          "@Validation.Minimum": 0,
          "@Validation.Maximum": 255,
        },
        "svc.entity/single": {
          "@Validation.Minimum": 0,
          "@Validation.Maximum": 1,
        },
        "svc.entity/int32ExclusiveMin": {
          "@Validation.Minimum@Validation.Exclusive": true,
          "@Validation.Minimum": 0,
        },
        "svc.entity/int32ExclusiveMax": {
          "@Validation.Maximum@Validation.Exclusive": true,
          "@Validation.Maximum": 100,
        },
      },
    },
  };

  const openapi = lib.csdl2openapi(csdl, {});
  const props = openapi.components.schemas["svc.entity"].properties;

  assert.deepStrictEqual(
    props.int32,
    { type: "integer", format: "int32", minimum: 1, maximum: 500 },
    "int32 minimum and maximum"
  );
  assert.deepStrictEqual(
    props.int16,
    { type: "integer", format: "int16", minimum: 0, maximum: 100 },
    "int16 minimum and maximum"
  );
  assert.deepStrictEqual(
    props.sbyte,
    { type: "integer", format: "int8", minimum: -128, maximum: 127 },
    "sbyte minimum and maximum"
  );
  assert.deepStrictEqual(
    props.byte,
    { type: "integer", format: "uint8", minimum: 0, maximum: 255 },
    "byte minimum and maximum"
  );
  assert.deepStrictEqual(
    props.single,
    {
      anyOf: [
        { type: "number", format: "float", minimum: 0, maximum: 1 },
        { type: "string" },
      ],
      example: 3.14,
    },
    "single anyOf[0] minimum and maximum"
  );
  assert.strictEqual(
    props.int32ExclusiveMin.exclusiveMinimum,
    true,
    "int32 exclusiveMinimum"
  );
  assert.strictEqual(
    props.int32ExclusiveMax.exclusiveMaximum,
    true,
    "int32 exclusiveMaximum"
  );
});

it("Error Logging when name and title are missing", () => {
  const csdl = { name: undefined, title: undefined };
  const actual = lib.csdl2openapi(csdl, {});

  assert.ok(actual, "Function should execute without errors");
  console.log("Error handling executed successfully");
});

describe("Media stream paths", () => {
  it("generates /$value GET and PUT for media entity ($HasStream)", () => {
    const csdl = {
      $Version: "4.0",
      $EntityContainer: "this.Container",
      this: {
        doc: {
          $Kind: "EntityType",
          $HasStream: true,
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
          name: {},
        },
        Container: {
          $Kind: "EntityContainer",
          docs: { $Collection: true, $Type: "this.doc", $ContainsTarget: true },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    const valuePath = "/docs({ID})/$value";
    assert.ok(openapi.paths[valuePath], `Expected path ${valuePath}`);
    assert.ok(openapi.paths[valuePath].get, "Expected GET on $value");
    assert.ok(openapi.paths[valuePath].put, "Expected PUT on $value");
    assert.deepStrictEqual(
      Object.keys(openapi.paths[valuePath].get.responses[200].content),
      ["*/*"],
      "Default content type is */*"
    );
  });

  it("uses @Core.AcceptableMediaTypes for content type in /$value", () => {
    const csdl = {
      $Version: "4.0",
      $EntityContainer: "this.Container",
      $Reference: {
        dummy: { $Include: [{ $Namespace: "Org.OData.Core.V1", $Alias: "Core" }] },
      },
      this: {
        doc: {
          $Kind: "EntityType",
          $HasStream: true,
          "@Core.AcceptableMediaTypes": ["application/pdf", "image/png"],
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
        },
        Container: {
          $Kind: "EntityContainer",
          docs: { $Collection: true, $Type: "this.doc", $ContainsTarget: true },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    const valuePath = "/docs({ID})/$value";
    assert.ok(openapi.paths[valuePath], `Expected path ${valuePath}`);
    const contentKeys = Object.keys(openapi.paths[valuePath].get.responses[200].content);
    assert.deepStrictEqual(contentKeys, ["application/pdf", "image/png"]);
  });

  it("generates GET and PUT for Edm.Stream property", () => {
    const csdl = {
      $Version: "4.0",
      $EntityContainer: "this.Container",
      this: {
        doc: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
          content: { $Type: "Edm.Stream" },
        },
        Container: {
          $Kind: "EntityContainer",
          docs: { $Collection: true, $Type: "this.doc", $ContainsTarget: true },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    const propPath = "/docs({ID})/content";
    assert.ok(openapi.paths[propPath], `Expected path ${propPath}`);
    assert.ok(openapi.paths[propPath].get, "Expected GET on stream property");
    assert.ok(openapi.paths[propPath].put, "Expected PUT on stream property");
    assert.deepStrictEqual(
      Object.keys(openapi.paths[propPath].put.requestBody.content),
      ["*/*"],
      "Default content type is */*"
    );
  });

  it("uses @Core.MediaType annotation on Edm.Stream property", () => {
    const csdl = {
      $Version: "4.0",
      $EntityContainer: "this.Container",
      $Reference: {
        dummy: { $Include: [{ $Namespace: "Org.OData.Core.V1", $Alias: "Core" }] },
      },
      this: {
        doc: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
          content: { $Type: "Edm.Stream", "@Core.MediaType": "application/pdf" },
        },
        Container: {
          $Kind: "EntityContainer",
          docs: { $Collection: true, $Type: "this.doc", $ContainsTarget: true },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    const propPath = "/docs({ID})/content";
    assert.ok(openapi.paths[propPath], `Expected path ${propPath}`);
    assert.deepStrictEqual(
      Object.keys(openapi.paths[propPath].get.responses[200].content),
      ["application/pdf"]
    );
  });

  it("falls back to */* when @Core.MediaType is a path expression on Edm.Stream property", () => {
    const csdl = {
      $Version: "4.0",
      $EntityContainer: "this.Container",
      $Reference: {
        dummy: { $Include: [{ $Namespace: "Org.OData.Core.V1", $Alias: "Core" }] },
      },
      this: {
        doc: {
          $Kind: "EntityType",
          $Key: ["ID"],
          ID: { $Type: "Edm.Guid" },
          content: { $Type: "Edm.Stream", "@Core.MediaType": { $Path: "mimeType" } },
          mimeType: { default: "application/octet-stream" },
        },
        Container: {
          $Kind: "EntityContainer",
          docs: { $Collection: true, $Type: "this.doc", $ContainsTarget: true },
        },
      },
    };
    const openapi = lib.csdl2openapi(csdl, {});
    const propPath = "/docs({ID})/content";
    assert.ok(openapi.paths[propPath], `Expected path ${propPath}`);
    assert.deepStrictEqual(
      Object.keys(openapi.paths[propPath].get.responses[200].content),
      ["*/*"],
      "Path expression MediaType falls back to */*"
    );
  });
});

describe("CAP / CS01", () => {
  it("FilterRestrictions, NavigationRestrictions, and SortRestrictions", () => {
    const csdl = {
      $Reference: {
        dummy: {
          $Include: [
            { $Namespace: "Org.OData.Capabilities.V1", $Alias: "Capabilities" },
          ],
        },
      },
      $EntityContainer: "this.Container",
      this: {
        thing: {
          $Kind: "EntityType",
          $Key: ["key"],
          key: {},
          one: {},
          two: {},
          nav: {
            $Type: "this.thing",
            $Kind: "NavigationProperty",
            $ContainsTarget: true,
          },
        },
        Container: {
          things: {
            $Type: "this.thing",
            $Collection: true,
            "@Capabilities.FilterRestrictions": {
              RequiredProperties: [
                { $PropertyPath: "two" }, // Note: this syntax is only used by CAP
              ],
            },
            "@Capabilities.NavigationRestrictions": {
              RestrictedProperties: [
                {
                  NavigationProperty: { $NavigationPropertyPath: "nav" }, // Note: this syntax is only used by CAP
                  Navigability: { $EnumMember: "Single" }, // Note: this syntax is only used by CAP
                },
              ],
            },
            "@Capabilities.SortRestrictions": {
              NonSortableProperties: [
                { $PropertyPath: "one" }, // Note: this syntax is only used by CAP
              ],
            },
          },
        },
      },
    };
    const expected = {
      paths: {
        "/things": {
          get: {
            summary: "Retrieves a list of things.",
            tags: ["things"],
            parameters: [
              { $ref: "#/components/parameters/top" },
              { $ref: "#/components/parameters/skip" },
              { $ref: "#/components/parameters/search" },
              {
                in: "query",
                name: "$filter",
                schema: { type: "string" },
                description:
                  "Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)\n\nRequired filter properties:\n- two",
              },
              { $ref: "#/components/parameters/count" },
              {
                in: "query",
                name: "$orderby",
                description: "Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["key", "key desc", "two", "two desc"],
                  },
                },
              },
              {
                in: "query",
                name: "$select",
                description:
                  "Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["key", "one", "two"],
                  },
                },
              },
              {
                in: "query",
                name: "$expand",
                description:
                  "The value of $expand query option is a comma-separated list of navigation property names, \
stream property names, or $value indicating the stream content of a media-entity. \
The corresponding related entities and stream values will be represented inline, \
see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)",
                explode: false,
                schema: {
                  type: "array",
                  uniqueItems: true,
                  items: {
                    type: "string",
                    enum: ["*", "nav"],
                  },
                },
              },
            ],
            responses: {
              200: {
                description: "Retrieved things",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      title: "Collection of thing",
                      properties: {
                        "@odata.count": {
                          $ref: "#/components/schemas/count",
                        },
                        value: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/this.thing",
                          },
                        },
                        "@odata.nextLink": {
                          type: "string",
                          format: "uri",
                          description: "URL of the next page in server-driven paging, see [Server-driven Paging](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_ServerDrivenPaging)",
                        },
                      },
                    },
                  },
                },
              },
              "4XX": {
                $ref: "#/components/responses/error",
              },
            },
          },
          post: {},
        },
        "/things('{key}')": {
          get: {},
          patch: {},
          delete: {},
        },
        "/things('{key}')/nav": {
          get: {},
          patch: {},
        },
        "/$batch": { post: {} },
      },
    };
    const actual = lib.csdl2openapi(csdl, {});
    assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
    assert.deepStrictEqual(
      operations(actual),
      operations(expected),
      "Operations"
    );
    assert.deepStrictEqual(
      actual.paths["/things"].get,
      expected.paths["/things"].get,
      "GET things"
    );
  });
});

describe("REST protocol", () => {
  const csdl = {
    $EntityContainer: "this.Container",
    this: {
      Book: {
        $Kind: "EntityType",
        $Key: ["ID"],
        ID: { $Type: "Edm.Int32" },
        title: { $Nullable: true },
        authors: { $Kind: "NavigationProperty", $Type: "this.Author", $Collection: true },
      },
      Author: {
        $Kind: "EntityType",
        $Key: ["ID"],
        ID: { $Type: "Edm.Int32" },
      },
      Container: {
        Books: { $Type: "this.Book", $Collection: true },
      },
    },
  };

  test("REST collection response uses oneOf: bare array OR object with count+value", () => {
    const openapi = lib.csdl2openapi(csdl, { protocol: "rest" });
    const schema = openapi.paths["/Books"].get.responses[200].content["application/json"].schema;
    assert.ok(Array.isArray(schema.oneOf), "REST collection response schema must use oneOf");
    assert.strictEqual(schema.oneOf.length, 2, "oneOf must have exactly 2 variants");

    const [arrayVariant, objectVariant] = schema.oneOf;
    assert.strictEqual(arrayVariant.type, "array", "first variant must be bare array");

    assert.strictEqual(objectVariant.type, "object", "second variant must be object");
    assert.ok("value" in objectVariant.properties, "object variant must have value property");
    assert.ok("count" in objectVariant.properties, "object variant must use 'count' (not '@count') for REST");
    assert.ok(!("@count" in objectVariant.properties), "object variant must not use '@count'");
    assert.ok(!("@odata.count" in objectVariant.properties), "object variant must not use '@odata.count'");
  });

  test("REST collection response has no @odata.nextLink", () => {
    const openapi = lib.csdl2openapi(csdl, { protocol: "rest" });
    const schema = openapi.paths["/Books"].get.responses[200].content["application/json"].schema;
    const schemaStr = JSON.stringify(schema);
    assert.ok(!schemaStr.includes("nextLink"), "REST collection response must not include nextLink");
  });

  test("REST nav-property expansion uses @odata.count", () => {
    const openapi = lib.csdl2openapi(csdl, { protocol: "rest" });
    const bookSchema = openapi.components.schemas["this.Book"].properties;
    assert.ok("authors@odata.count" in bookSchema, "nav-property expansion must use authors@odata.count");
    assert.ok(!("authors@count" in bookSchema), "must not emit bare authors@count");
  });

  test("OData collection response is unaffected by REST changes", () => {
    const openapi = lib.csdl2openapi(csdl, {});
    const schema = openapi.paths["/Books"].get.responses[200].content["application/json"].schema;
    assert.ok(!schema.oneOf, "OData collection response must not use oneOf");
    assert.strictEqual(schema.type, "object", "OData collection response must be an object");
  });
});

function check(actual, expected) {
  assert.deepStrictEqual(paths(actual), paths(expected), "Paths");
  assert.deepStrictEqual(
    operations(actual),
    operations(expected),
    "Operations"
  );
  assert.deepStrictEqual(actual, expected, "OpenAPI document");
}

function paths(openapi) {
  return Object.keys(openapi.paths).sort();
}

function operations(openapi) {
  const p = {};
  Object.keys(openapi.paths).forEach((template) => {
    p[template] = Object.keys(openapi.paths[template]).filter(
      (op) => op != "parameters"
    );
  });
  return p;
}

function schemas(openapi) {
  return Object.keys(openapi.components.schemas)
    .sort()
    .filter((s) => s.includes("."));
}
