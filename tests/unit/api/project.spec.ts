import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import type { StorePort } from '@codemind/core';
import { buildApp } from '../../../packages/api/src/app';
import { ACME_SHOP_PROJECT, acmeShopGraph } from '../../support/acme-shop-graph';
import { createInMemoryStore } from '../../support/in-memory-store';
import { counting, defaultDeps, errorBody } from './support';
import type { Counted } from './support';

// Final-delivery review: the web showed the question screen, titled with the id, for a project that
// does not exist, because it only knew the sample-project constant. `GET /api/projects/{projectId}`
// tells the web whether a project exists, and its name, language, framework and edge count; never its
// root path.

const UNKNOWN_ID = '00000000-0000-0000-0000-000000000000';

let app: FastifyInstance | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
});

/** The ready app over the acme-shop subset in memory, its project id and the counted store. */
async function projectApp(): Promise<{ app: FastifyInstance; projectId: string; store: Counted<StorePort> }> {
  const loaded = createInMemoryStore({ projects: [{ project: ACME_SHOP_PROJECT, graph: acmeShopGraph() }] });
  const store = counting(loaded.store);
  const built = await buildApp({ ...defaultDeps(), store: store.port }, { rateLimit: { max: 1_000_000, windowMs: 60_000 } });
  await built.ready();
  app = built;
  return { app: built, projectId: loaded.projectIds[0]!, store };
}

describe('GET /api/projects/{projectId}', () => {
  it('A stored project is described without its root path', async () => {
    // Arrange
    const { app: target, projectId, store } = await projectApp();
    const stored = await store.port.getProject(projectId);

    // Act
    const response = await target.inject({ method: 'GET', url: `/api/projects/${projectId}` });

    // Assert
    expect(response.statusCode).toBe(200);
    expect(response.json()).toStrictEqual({
      id: projectId,
      name: 'acme-shop',
      language: 'php',
      framework: 'laravel',
      edgeCount: stored.edgeCount,
    });
    expect(response.body).not.toContain('fixtures/acme-shop');
  });

  it('An unknown project answers 404 PROJECT_NOT_FOUND', async () => {
    // Arrange
    const { app: target } = await projectApp();

    // Act
    const response = await target.inject({ method: 'GET', url: `/api/projects/${UNKNOWN_ID}` });

    // Assert
    expect(response.statusCode).toBe(404);
    expect(response.json()).toStrictEqual(errorBody('PROJECT_NOT_FOUND', 'project not found'));
  });

  it('An id that is not a UUID answers 400 VALIDATION_ERROR without a store call', async () => {
    // Arrange
    const { app: target, store } = await projectApp();
    const before = store.calls();

    // Act
    const response = await target.inject({ method: 'GET', url: '/api/projects/not-a-uuid' });

    // Assert
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('VALIDATION_ERROR');
    expect(store.calls()).toBe(before);
  });

  it('A project without a framework is described with framework null', async () => {
    // Arrange
    const loaded = createInMemoryStore({ projects: [{ project: { ...ACME_SHOP_PROJECT, framework: undefined }, graph: acmeShopGraph() }] });
    const built = await buildApp({ ...defaultDeps(), store: loaded.store }, { rateLimit: { max: 1_000_000, windowMs: 60_000 } });
    await built.ready();
    app = built;

    // Act
    const response = await built.inject({ method: 'GET', url: `/api/projects/${loaded.projectIds[0]!}` });

    // Assert
    expect(response.statusCode).toBe(200);
    expect(response.json().framework).toBeNull();
  });
});
