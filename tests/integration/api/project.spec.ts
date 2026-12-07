import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createPostgresStore, loadSeed } from '@codemind/adapter-store-postgres';
import type { StorePort } from '@codemind/core';
import { buildApp } from '../../../packages/api/src/app';
import { seedProjects } from '../../../packages/cli/src/seed/parse-seed';
import { SAMPLE_PROJECTS } from '../../../packages/web/src/data/sample-projects';
import { describeWithDatabase, useTransactionPerTest } from '../helpers/db';
import { createInMemorySourceTree } from '../../support/in-memory-source-tree';
import { createScriptedLlm } from '../../support/scripted-llm';

// Final-delivery review: `GET /api/projects/{projectId}` over the seed, as the web asks it. As in
// tests/integration/api/impact.spec.ts, the seed is loaded in the harness transaction (reverted when
// the test ends) and the app is driven with `inject`.

const SEED = readFileSync(resolve('seeds/graph-dump.sql'), 'utf8');

describeWithDatabase('GET /api/projects/{projectId} over the seed (integration)', () => {
  const db = useTransactionPerTest();
  let app: FastifyInstance | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  /** Loads the seed in the harness transaction and returns a store bound to it. */
  async function seeded(): Promise<StorePort> {
    const names = seedProjects(SEED).map((project) => project.name);
    await db().query('DELETE FROM project WHERE name = ANY($1::text[])', [names]);
    await loadSeed(db(), { sql: SEED, projectNames: names });
    return createPostgresStore({ transaction: db() });
  }

  /** The ready app over `store`. */
  async function appOver(store: StorePort): Promise<FastifyInstance> {
    app = await buildApp(
      { store, llm: createScriptedLlm('evaluation').llm, source: createInMemorySourceTree({}).source, now: () => new Date(), workspaceRoot: '/workspace' },
      { rateLimit: { max: 1000, windowMs: 60_000 } },
    );
    await app.ready();
    return app;
  }

  it('Each seeded project is described as the web sample constant describes it', async () => {
    // Arrange
    const target = await appOver(await seeded());

    for (const sample of SAMPLE_PROJECTS) {
      // Act
      const response = await target.inject({ method: 'GET', url: `/api/projects/${sample.id}` });

      // Assert
      expect(response.statusCode).toBe(200);
      expect(response.json()).toStrictEqual({
        id: sample.id,
        name: sample.name,
        language: sample.language,
        framework: sample.framework,
        edgeCount: sample.edgeCount,
      });
    }
  });

  it('An unknown project answers 404 PROJECT_NOT_FOUND over the database', async () => {
    // Arrange
    const target = await appOver(await seeded());

    // Act
    const response = await target.inject({ method: 'GET', url: '/api/projects/00000000-0000-0000-0000-000000000000' });

    // Assert
    expect(response.statusCode).toBe(404);
    expect(response.json().error.code).toBe('PROJECT_NOT_FOUND');
  });
});
