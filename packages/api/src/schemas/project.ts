import { z } from 'zod';
import { PROJECT_LANGUAGES } from '@codemind/core';
import { projectIdParamsSchema } from './common.js';

// The payload of `GET /api/projects/{projectId}` (final-delivery review): what the web needs to tell
// whether a project exists and to write its project bar. The root path is never published.

/** The path parameters of `GET /api/projects/{projectId}`: the project id. */
export const projectParamsSchema = projectIdParamsSchema;

/** The path parameters of `GET /api/projects/{projectId}`. */
export type ProjectParams = z.infer<typeof projectParamsSchema>;

/** The `200` body of `GET /api/projects/{projectId}`. */
export const projectResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  language: z.literal(PROJECT_LANGUAGES),
  framework: z.string().nullable(),
  edgeCount: z.int().min(0),
});

/** The `200` body of `GET /api/projects/{projectId}`. */
export type ProjectResponse = z.infer<typeof projectResponseSchema>;
