import type { ReactElement } from 'react';
import { createBrowserRouter, useParams, type RouteObject } from 'react-router';
import { AskPage } from './pages/AskPage';
import { ImpactPage } from './pages/ImpactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProjectPickerPage } from './pages/ProjectPickerPage';
import { RouteErrorPage } from './pages/RouteErrorPage';
import { useProjectLookup } from './pages/useProjectLookup';
import { PageFrame } from './components/PageFrame';
import type { ProjectResponse } from './services/api-client';

/**
 * Screen 2 for the `projectId` of its path, keyed by that id: going from one project to another remounts
 * the page, so no answer of the other project survives and its pending question is aborted (DIS-65
 * design D21).
 */
function ProjectQueryRoute(): ReactElement {
  const { projectId = '' } = useParams();
  return <ProjectRoute key={projectId} projectId={projectId} screen={AskPage} />;
}

/**
 * Screen 3 for the `projectId` of its path, keyed by that id as {@link ProjectQueryRoute}: going to another
 * project's impact screen remounts it, so nothing of the previous project survives and its pending request
 * is aborted (DIS-14 design D2).
 */
function ProjectImpactRoute(): ReactElement {
  const { projectId = '' } = useParams();
  return <ProjectRoute key={projectId} projectId={projectId} screen={ImpactPage} />;
}

/** Props of {@link ProjectRoute}. */
interface ProjectRouteProps {
  /** The project id of the path. */
  projectId: string;
  /** The screen shown for an existing project. */
  screen: (props: { projectId: string; project?: ProjectResponse }) => ReactElement;
}

/**
 * The screen of a project path once its project is known (final-delivery review): a project the API does
 * not have shows the not-found screen; while a project outside the sample constant is looked up, a status
 * line; otherwise the screen, with the project the API described when there is one.
 */
function ProjectRoute({ projectId, screen: Screen }: ProjectRouteProps): ReactElement {
  const lookup = useProjectLookup(projectId);
  if (lookup.status === 'not-found') {
    return <NotFoundPage />;
  }
  if (lookup.status === 'loading') {
    return (
      <PageFrame>
        <p role="status" className="text-sm text-ink-muted">
          Cargando proyecto…
        </p>
      </PageFrame>
    );
  }
  return <Screen projectId={projectId} project={lookup.status === 'found' ? lookup.project : undefined} />;
}

/**
 * The routes of the web client (web-foundation, "Paths of the web client and their screens"; DIS-58 design
 * D2): `/` is Screen 1, `/p/{projectId}` is Screen 2 (DIS-65), `/p/{projectId}/impact` is Screen 3 (DIS-14)
 * and any other path is the not-found screen.
 * One pathless root route wraps every screen and declares the app's error screen as its `errorElement`
 * (project-picker, "App error screen"; DIS-60 design D11): it has no element, so React Router renders its
 * children. The app mounts the table in a browser router; the tests and the accessibility gate mount the
 * same table in a memory router.
 */
export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <ProjectPickerPage /> },
      { path: '/p/:projectId', element: <ProjectQueryRoute /> },
      { path: '/p/:projectId/impact', element: <ProjectImpactRoute /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

/**
 * Creates the browser router of the app over {@link routes}.
 *
 * @returns The router `main.tsx` mounts.
 */
export function createAppRouter(): ReturnType<typeof createBrowserRouter> {
  return createBrowserRouter(routes);
}
