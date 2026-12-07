import { useEffect, useState } from 'react';
import { isSampleProject } from '../components/project-display';
import { ApiError, getProject, type ProjectResponse } from '../services/api-client';

/**
 * Where the lookup of the project of a path stands (final-delivery review): a sample project is known
 * without asking; any other is looked up in the API, and only a `404 PROJECT_NOT_FOUND` means it does not
 * exist. Any other failure keeps the screen usable, titled with the id, as before the lookup existed.
 */
export type ProjectLookup =
  | { status: 'sample' }
  | { status: 'loading' }
  | { status: 'found'; project: ProjectResponse }
  | { status: 'not-found' }
  | { status: 'unavailable' };

/**
 * Looks the project of a path up once per id, aborting the request when the screen unmounts (the routes
 * key the screen by the id, so another id mounts it again).
 *
 * @param projectId - The project id of the path.
 * @returns Where the lookup stands.
 */
export function useProjectLookup(projectId: string): ProjectLookup {
  const sample = isSampleProject(projectId);
  const [lookup, setLookup] = useState<ProjectLookup>(sample ? { status: 'sample' } : { status: 'loading' });
  useEffect(() => {
    if (sample) {
      return undefined;
    }
    const controller = new AbortController();
    getProject(projectId, { signal: controller.signal }).then(
      (project) => setLookup({ status: 'found', project }),
      (failure: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const notFound = failure instanceof ApiError && failure.code === 'PROJECT_NOT_FOUND';
        setLookup({ status: notFound ? 'not-found' : 'unavailable' });
      },
    );
    return () => controller.abort();
  }, [projectId, sample]);
  return lookup;
}
