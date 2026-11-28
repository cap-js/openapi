# Change Log

All notable changes to this project will be documented in this file.
This project adheres to [Semantic Versioning](http://semver.org/).
The format is based on [Keep a Changelog](http://keepachangelog.com/).

## [Unreleased]

### Added
### Changed
### Deprecated
### Removed
### Fixed
- `@Capabilities.ExpandRestrictions.NonExpandableProperties` on an entity set is now also applied to the `$expand` parameter when that entity is reached via navigation (e.g. `GET /Books({ID})/chapters`), not only on its own top-level path.
### Security

## [1.7.1] - 2026-11-13

### Added
### Changed
### Deprecated
### Removed
### Fixed
- The `$search` parameter description now points to SAP HANA search syntax docs, not OData search syntax.
- When a pre-linked (`LinkedCSN`) model is passed to `compile()`, the prototype chain is now preserved after internal cloning, preventing `Element "IsActiveEntity" does not result from the query` errors with `@sap/cds-compiler` v7.x when used via `@cap-js/ord`
- REST collection responses now accurately document both response shapes using `oneOf`: a bare array (returned without `$count`) and an object with `count` + `value` (returned with `$count=true`). Previously the spec always described an object wrapper that didn't match the bare-array response.
- REST collection responses now use `count` (not `@count`) as the count property name, matching the actual CAP REST runtime response.
- Navigation property expansion count is corrected from `nav@count` to `nav@odata.count` for both OData and REST protocols.
- OData collection responses now use `@odata.count` and `@odata.nextLink` instead of the OData 4.01 short forms `@count` and `@nextLink`, matching what CAP actually returns at runtime.
- Compositions of `@readonly` entities no longer advertise write operations (POST/PATCH/DELETE) on their navigation paths
- `@Common.Label` values containing i18n placeholders (e.g. `{i18n>BooksPlural}`) on a source entity type are no longer mangled by camelCase word-splitting in navigation property operation summaries
### Security

## [1.7.0] - 2026-10-06

### Added
- Added `defaultProtocol` configuration option as fallback if no config is provided.
- Collection responses now include the optional `@odata.nextLink` / `@nextLink` property in their schema, documenting server-driven paging as per the OData specification.
### Changed
- set `odata` as the service protocol if no protocol is set to match the default behavior of `@sap/cds`. Provide `cds.env.openapi.defaultProtocol = "rest"` to restore old behavior.
- ER diagrams are now rendered using the yuml.me v1 API (`app.yuml.me`), avoiding the 'please migrate' image. The diagram and legend are displayed as clickable SVG images.
### Deprecated
### Removed
### Fixed
- `@Common.Label` values containing i18n placeholders (e.g. `{i18n>TasksPlural}`) are no longer corrupted by camelCase word-splitting in tag names
- Entities that are transitively autoexposed and should still be considered readonly, do not generate documentation for write endpoints anymore
- Back-reference navigation properties on child entities in compositions (the generated `parent` nav pointing back up) are no longer emitted in the OpenAPI read schema
- Implicitly auto-exposed composition targets (annotated `@cds.autoexposed` by the CDS compiler) no longer generate top-level GET paths that CAP would reject with 405
- OpenAPI compilation is now pure: the input CSN is no longer mutated during compilation
- Services annotated with `@protocol: 'rest'` no longer include a `/$batch` path in the generated OpenAPI document
### Security

## [1.6.0] - 2026-08-04

### Added
- Support `@Validation.MinItems` and `@Validation.MaxItems` annotations on collection-typed properties and action parameters to emit `minItems`/`maxItems` in the generated OpenAPI schema
### Changed
### Deprecated
### Removed
### Fixed
- `@assert.range` (and `@Validation.Minimum`/`@Validation.Maximum`) on properties and action parameters of type `Edm.Int32`, `Edm.Int16`, `Edm.SByte`, and `Edm.Byte` now correctly produces `minimum`/`maximum` in the generated OpenAPI schema
### Security

## [1.5.0] - 2026-06-13

### Added
- Generate media stream paths (GET and PUT) for media entities and `Edm.Stream` properties
### Changed
### Deprecated
### Removed
### Fixed
- Restore bound actions/functions on containment navigation paths (regression since v1.2.0)
- Function parameters annotated with `@mandatory` no longer lead to "Unexpected mandatory after optional parameter" error
- `GET`, `PATCH`, and `DELETE` endpoints are now exposed as navigation paths for `*_texts` entities
### Security

## [1.4.2] - 2026-05-18

### Security
- Replaced unauthorized release 1.4.1 — this version is identical to 1.4.0

## [1.4.0] - 2026-03-18

### Added
- Opt-in option `shortActionPaths` to use simplified bound action paths (e.g., `.../Discount` instead of `.../ODataDemo.Discount`). Enable via `{ "cds": { "openapi": { "shortActionPaths": true } } }` in `package.json`.

### Changed
- Removed special characters from placeholders for fields like short text, description, etc.

### Fixed
- Autoexposed `.texts` entities are now excluded from OpenAPI document
- Generate navigation paths to CRUD-disabled entities

### Security

## [1.3.1] - 2026-01-08

### Fixed
- Properties marked with `@Capabilities.ExpandRestrictions.NonExpandableProperties` are now excluded from OpenAPI schemas

### Security

## [1.3.0] - 2025-12-16

### Added
- Util to regenerate OpenAPI test snapshots
- Calling `cds compile -2 openapi` now emits events: `compile.to.openapi` with an object parameter, containing the source model and the compilation options before the compilation takes place. `after:compile.to.openapi` carries the same parameter with an additional `result` property, containing the output of the compilation process.

### Changed
- Operations: `@Core.Description` maps to `summary`, `@Core.LongDescription` maps to `description`
- Parameters and schema properties: use `@Core.LongDescription` with fallback to `@Core.Description`
- Service info: use `@Core.LongDescription` with fallback to `@Core.Description`
- Acronyms in names are now preserved and not split in description fields.
- Tags now display with spaces instead of underscores, and camelCase tags are automatically converted to space-separated words (e.g., "camelCase" becomes "camel Case").

### Fixed
- Reading json from project root
- Correctly handle `@Core.Immutable` properties in PATCH requests.
- Actions without parameters now include `requestBody` with `Content-Type: application/json` in OpenAPI spec to prevent 415 errors


## Version 1.2.4 - tbd

### Fixed

- Upgraded qs dependency to 6.14.1 to fix security issue (missing check for array bounds)

## Version 1.2.3 - 28.05.2025

### Added

- Now writes config file path in case of errors.

### Changed

- Allow array of objects for `@protocol` annotation

### Fixed

- Properly consume `@Capabilities.UpdateRestrictions.UpdateMethod`

## Version 1.2.2 - 13.05.2025

### Fixed

- Properties with `@mandatory` annotation is now added to `required` array.

## Version 1.2.1 - 11.03.2025

### Changed

- Replaced `console.warn` statements with `cds.debug` logs for warning messages.

## Version 1.2.0 - 28.02.2025

### Added

- Now supports `@EntityRelationship` annotations.

### Fixed

- Parameter aliases conflict with system query options.
- Fixed action/function invocation on navigation path to align with CAP runtime.

## Version 1.1.2 - 27.01.2025

### Added

- Now supports `odata-v4` protocol in the `@protocol` allowed values in CDS along with `odata` and `rest`.

### Fixed

- Fixed the filename issue: when there is only one service in the CDL source, the OpenAPI document is now generated with the filename corresponding to the service name rather than the CDL source filename.

## Version 1.1.1 - 13.12.2024

### Fixed

- Fixes server URL based on the version provided by `--odata-version` value.

## Version 1.1.0 - 04.12.2024

### Added

- Now supports `x-sap` extensions using `@OpenAPI.Extensions` annotations in service, entity and function/action level.

### Fixed

- Fixed allowedValues on all primitive types.
- Removed duplicates in `tags`.
- No longer append protocol and service name information to the server URL incase of `openapi:servers` option.

## Version 1.0.7 - 17.10.2024

### Fixed

- Multiple protocols for a service now renders multiple openapi documents.
- Format and type are now preserved for function parameters.
- Fixed allowedValues on all primitive types.

### Changed

- Using `@title`, `@Core.Description` and `@Core.LongDescription` for titles and descriptions for improving the default texts in `info` object and `x-sap-shortText`.

### Added

- OpenAPI documents can now have `externalDocs` object provided through `@OpenAPI.externalDocs` annotation in the service level of CDS.
- OpenAPI documents now throws warning if `securitySchemas` are not found.
- Introduced `--openapi:config-file` option to incorporate all the options for cds compile command in a JSON configuration file, inline options take precedence over those defined in the configuration file.

## Version 1.0.6 - 23.09.2024

### Fixed

- Entities annotated with `@cds.autoexpose[d]` but explicitly exposed in the service are now made read-write.
- Added a wrapper `properties` object for primitive return types.
- Adding protocol and service name information to the server URL incase of `openapi:servers` option.

### Changed

- Using `@title`, `@Core.Description` and `@Core.LongDescription` for titles and descriptions for improving the default texts in `info` object and `x-sap-shortText`.

## Version 1.0.5 - 30.07.2024

### Changed

- UUID type elements are not going to have the property of required.

### Fixed

- properties with `@mandatory` annotation is not added to `required` array.

## Version 1.0.4 - 14.05.2024

### Changed

- Minor changes

## Version 1.0.3 - 14.05.2024

### Changed

- Removed registering compile target

## Version 1.0.2 - 02.05.2024

### Fixed

- Bug fixes

## Version 1.0.1 - 02.05.2024

### Fixed

- Bug fixes

## Version 1.0.0 - 02.05.2024

### Added

- Initial release
