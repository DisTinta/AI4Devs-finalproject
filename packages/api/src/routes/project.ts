import type { FastifyInstance } from 'fastify';
import type { Project } from '@codemind/core';
import type { DomainErrorMapping, DomainErrorTable } from '../plugins/error-handler.js';
import { errorSchema } from '../schemas/common.js';
import { projectParamsSchema, projectResponseSchema } from '../schemas/project.js';
import type { ProjectParams, ProjectResponse } from '../schemas/project.js';

/** The domain error table of `GET /api/projects/{projectId}`: only an unknown project. */
export const PROJECT_DOMAIN_ERRORS: DomainErrorTable = new Map<string, DomainErrorMapping>([
  ['PROJECT_NOT_FOUND', { status: 404, message: 'project not found', details: () => ({}) }],
]);

/**
 * The public form of a stored project, built field by field so the root path and any field core adds
 * later are never published without touching the schema.
 *
 * @param project The stored project.
 * @returns The `200` body.
 */
export function toPublicProject(project: Project): ProjectResponse {
  return {
    id: project.id,
    name: project.name,
    language: project.language,
    framework: project.framework ?? null,
    edgeCount: project.edgeCount,
  };
}

/**
 * Registers `GET /api/projects/{projectId}` (final-delivery review): the web asks it for a project
 * outside the sample-project constant, so an unknown id shows the not-found screen instead of an
 * empty question screen titled with the id.
 *
 * @param app The instance to register the route on.
 */
export function registerProjectRoute(app: FastifyInstance): void {
  const schema = {
    params: projectParamsSchema,
    response: { 200: projectResponseSchema, 400: errorSchema, 404: errorSchema, 429: errorSchema, 500: errorSchema },
  };
  app.get('/api/projects/:projectId', { schema, config: { domainErrors: PROJECT_DOMAIN_ERRORS } }, async (request) => {
    const { projectId } = request.params as ProjectParams;
    return toPublicProject(await app.deps.store.getProject(projectId));
  });
}
