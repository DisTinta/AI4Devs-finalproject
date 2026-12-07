import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from './router';

/** Renders the web client's routes in a memory router at `path`. */
function renderAt(path: string): void {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
}

/** Asserts the banner holds the product name and its tagline. */
function expectBanner(): void {
  const banner = screen.getByRole('banner');
  expect(within(banner).getByText('CODEMIND')).toBeDefined();
  expect(within(banner).getByText('Comprensión de repositorios con evidencia verificable')).toBeDefined();
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Routes of the web client', () => {
  it('An unknown path shows the not-found screen and leads back', async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt('/no-existe');
    const notFoundHeading = await screen.findByRole('heading', { level: 1 });
    const beforeClick = notFoundHeading.textContent;
    expectBanner();

    // Act
    await user.click(screen.getByRole('link', { name: 'Volver a la selección de proyecto' }));

    // Assert
    expect(beforeClick).toBe('Página no encontrada');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Elige un proyecto para explorar' }),
    ).toBeDefined();
  });
});

// Final-delivery review: a project outside the sample-project constant is looked up in the API, so an
// unknown id shows the not-found screen and a project of one's own its name.
describe('Projects outside the sample-project constant', () => {
  const UNKNOWN_ID = '00000000-0000-0000-0000-000000000000';
  const OWN_ID = '11111111-2222-4333-8444-555555555555';
  const SAMPLE_ID = 'a794456d-6d1b-5b55-a360-13fec83dc7bc';

  /** Stubs `fetch` with one response for `GET /api/projects/{id}` and records the requested URLs. */
  function stubProjectLookup(status: number, body: unknown): string[] {
    const urls: string[] = [];
    vi.stubGlobal('fetch', (url: unknown, init?: RequestInit) => {
      urls.push(`${init?.method ?? 'GET'} ${String(url)}`);
      return Promise.resolve(new Response(JSON.stringify(body), { status }));
    });
    return urls;
  }

  const NOT_FOUND = { error: { code: 'PROJECT_NOT_FOUND', message: 'project not found', details: {} } };

  it('An unknown project id shows the not-found screen on Screens 2 and 3', async () => {
    for (const path of [`/p/${UNKNOWN_ID}`, `/p/${UNKNOWN_ID}/impact`]) {
      // Arrange
      const urls = stubProjectLookup(404, NOT_FOUND);

      // Act
      const { unmount } = render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);

      // Assert
      expect(await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeDefined();
      expect(screen.queryByText(UNKNOWN_ID)).toBeNull();
      expect(urls).toEqual([`GET /api/projects/${UNKNOWN_ID}`]);
      unmount();
    }
  });

  it('A project of your own is shown by its name', async () => {
    // Arrange
    stubProjectLookup(200, { id: OWN_ID, name: 'mi-repo', language: 'typescript', framework: null, edgeCount: 12 });

    // Act
    renderAt(`/p/${OWN_ID}`);

    // Assert
    expect(await screen.findByRole('heading', { level: 1, name: 'mi-repo' })).toBeDefined();
    expect(screen.getByText('TypeScript · 12 aristas')).toBeDefined();
  });

  it('A sample project is not looked up in the API', async () => {
    // Arrange
    const urls = stubProjectLookup(500, {});

    // Act
    renderAt(`/p/${SAMPLE_ID}`);

    // Assert
    expect(await screen.findByRole('heading', { level: 1, name: 'acme-shop' })).toBeDefined();
    expect(urls.filter((url) => url.includes('/api/projects/'))).toEqual([]);
  });

  it('A project that cannot be looked up is still shown by its id', async () => {
    // Arrange
    stubProjectLookup(500, 'not the API');

    // Act
    renderAt(`/p/${OWN_ID}`);

    // Assert
    expect(await screen.findByRole('heading', { level: 1, name: OWN_ID })).toBeDefined();
  });
});

describe('Component test environment', () => {
  it('Leak check, step 1: the not-found screen is rendered first', async () => {
    // Arrange / Act
    renderAt('/no-existe');

    // Assert
    expect(await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeDefined();
  });

  it('Rendered output does not leak between tests', async () => {
    // Arrange: the previous test rendered the not-found screen.

    // Act
    renderAt('/');
    await screen.findByRole('heading', { level: 1, name: 'Elige un proyecto para explorar' });

    // Assert
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe('Elige un proyecto para explorar');
  });
});
