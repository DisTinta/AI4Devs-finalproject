## Purpose

The HTTP endpoint `GET /api/projects/{projectId}`: it tells the web client whether a project exists and,
when it does, its name, language, framework and edge count, so a path with an unknown id shows the
not-found screen and a project outside the sample-project constant is shown by its name (final-delivery
review). It never publishes the project's root path.

## Requirements

### Requirement: Project description

`GET /api/projects/{projectId}` SHALL validate `projectId` as the other `/api/projects/{projectId}/...`
routes do (`api-foundation`, "Request validation by schema"): an id that is not a UUID SHALL answer `400
VALIDATION_ERROR` without any store call. For a stored project it SHALL answer `200` with exactly `{ id,
name, language, framework, edgeCount }`: `framework` the detected framework identifier or `null`, and
`edgeCount` the edges of the last snapshot. The body SHALL hold no other field; in particular, never the
root path. An id the store does not hold SHALL answer `404 PROJECT_NOT_FOUND` with the message «project
not found» and empty details. The route SHALL be rate limited and published in the OpenAPI document like
the other `/api/...` routes.

#### Scenario: A stored project is described without its root path

- **GIVEN** the API over a store holding acme-shop
- **WHEN** `GET /api/projects/{acme-shop id}` is sent
- **THEN** it answers `200` with `{ id, name: 'acme-shop', language: 'php', framework: 'laravel',
  edgeCount }`, `edgeCount` the stored one, and the body holds no root path

#### Scenario: An unknown project answers 404 PROJECT_NOT_FOUND

- **GIVEN** the API over a store holding acme-shop
- **WHEN** `GET /api/projects/00000000-0000-0000-0000-000000000000` is sent
- **THEN** it answers `404` with `{ error: { code: 'PROJECT_NOT_FOUND', message: 'project not found',
  details: {} } }`

#### Scenario: An id that is not a UUID answers 400 VALIDATION_ERROR without a store call

- **GIVEN** the API with a store that counts its calls
- **WHEN** `GET /api/projects/not-a-uuid` is sent
- **THEN** it answers `400` with the code `VALIDATION_ERROR` and the store received no call

#### Scenario: A project without a framework is described with framework null

- **GIVEN** the API over a store holding a project with no framework
- **WHEN** its description is asked
- **THEN** it answers `200` with `framework` `null`

#### Scenario: Each seeded project is described as the web sample constant describes it

- **GIVEN** the API over the database loaded with the seed
- **WHEN** each project of `packages/web/src/data/sample-projects.ts` is described
- **THEN** each answer is `200` with the constant's id, name, language, framework and edge count
