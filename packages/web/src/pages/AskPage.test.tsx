import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../router';
import type { AskAnswered, AskStatement } from '../services/api-client';

// Spec: openspec/changes/ask-page/specs/ask-page/spec.md (Screen 2 of the web client; DIS-65). Every
// test renders the real route table in a memory router with `fetch` replaced by a double (design D23).

/** The acme-shop project of the seed. */
const PROJECT_ID = 'a794456d-6d1b-5b55-a360-13fec83dc7bc';

/** A project id that is not in the sample-project constant (a project indexed with the CLI). */
const OTHER_PROJECT_ID = '0b5c7f2e-1d3a-4e6b-8f90-1a2b3c4d5e6f';

/** The ask URL of acme-shop. */
const ASK_URL = `/api/projects/${PROJECT_ID}/ask`;

/** The ellipsis of «Buscando evidencia…» (U+2026), written by code point. */
const ELLIPSIS = String.fromCodePoint(0x2026);

/** The pending status. */
const SEARCHING = `Buscando evidencia${ELLIPSIS}`;

/** The digit-group separator, a no-break space (U+00A0), written by code point. */
const NBSP = String.fromCodePoint(0x00a0);

/** The message of an invalid question. */
const INVALID = 'Escribe una pregunta de 5 a 500 caracteres.';

/** The suggested questions of acme-shop, in golden order. */
const Q1 = '¿Cómo se calcula el precio final de un pedido?';
const Q3 = '¿Cómo se validan los cupones?';
const Q4 = '¿Qué hace OrderObserver al crear un pedido?';

/** The excerpt of `ev-1`, with its line breaks and leading spaces. */
const EV1_EXCERPT = 'class PriceCalculator\n{\n    public function compute(Order $order): float\n}';

/** The excerpt of `ev-2`. */
const EV2_EXCERPT = '        return $order->shippingCost();';

/** The accessible names of the two evidence buttons of {@link ANSWERED}. */
const EV1_NAME = 'ev-1 · app/Services/PriceCalculator.php:16-44';
const EV2_NAME = 'ev-2 · app/Services/ShippingService.php:12';

/** The answered question of "An answered question shows the answer, its statements and its evidence". */
const ANSWERED: AskAnswered = {
  answer: 'El precio final se calcula en `PriceCalculator::compute()`.',
  statements: [
    {
      text: '`compute()` aplica el descuento antes del impuesto.',
      type: 'FACT',
      verification: 'entailed',
      evidenceIds: ['ev-1'],
    },
    { text: 'El envío se suma al final.', type: 'INFERENCE', verification: 'cited', evidenceIds: ['ev-1', 'ev-2'] },
  ],
  evidence: [
    { id: 'ev-1', file: 'app/Services/PriceCalculator.php', startLine: 16, endLine: 44, excerpt: EV1_EXCERPT },
    { id: 'ev-2', file: 'app/Services/ShippingService.php', startLine: 12, endLine: 12, excerpt: EV2_EXCERPT },
  ],
  confidence: 0.71,
  usage: {
    inputTokens: 4_000,
    outputTokens: 812,
    baselineTokens: 41_200,
    baselineEstimator: 'chars-div-4',
    savingsPct: 88,
    costUsd: 0.014,
    latencyMs: 2_100,
    cacheHit: false,
    generation: { inputTokens: 3_000, outputTokens: 600, costUsd: 0.01 },
    verification: { calls: 2, cacheHits: 0, inputTokens: 1_000, outputTokens: 212, costUsd: 0.004, latencyMs: 700 },
    projectCache: { queries: 10, cacheHits: 4, hitRatePct: 40 },
  },
};

/** One request the `fetch` double received. */
interface RecordedRequest {
  /** The first argument of `fetch`. */
  url: unknown;
  /** The second argument of `fetch`. */
  init: RequestInit | undefined;
}

/**
 * Replaces the global `fetch` with a double that records every request and answers with `answer`.
 *
 * @returns The recorded requests, in order.
 */
function stubFetch(answer: (request: RecordedRequest) => Promise<Response>): RecordedRequest[] {
  const requests: RecordedRequest[] = [];
  vi.stubGlobal('fetch', (url: unknown, init?: RequestInit) => {
    const request = { url, init };
    requests.push(request);
    return answer(request);
  });
  return requests;
}

/** An answer that never comes on its own: it rejects only when the request's signal aborts. */
function neverAnswer({ init }: RecordedRequest): Promise<Response> {
  return new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
  });
}

/** An answer of the API: `status` with `body` as JSON. */
function answerWith(status: number, body: unknown): () => Promise<Response> {
  return () => Promise.resolve(new Response(JSON.stringify(body), { status }));
}

/** Every text node under `root` that contains `text`. */
function textNodesWith(root: Node, text: string): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: Text[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (node.textContent?.includes(text) === true) {
      found.push(node as Text);
    }
  }
  return found;
}

/** Renders the web client's routes in a memory router at `path`. */
function renderAt(path: string): ReturnType<typeof render> {
  return render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
}

/**
 * Renders Screen 2 of acme-shop and waits for its level-1 heading.
 *
 * @returns What `render` returns, to unmount between runs.
 */
async function renderScreen2(): Promise<ReturnType<typeof render>> {
  const rendered = renderAt(`/p/${PROJECT_ID}`);
  await screen.findByRole('heading', { level: 1, name: 'acme-shop' });
  return rendered;
}

/** Whether `first` comes before `second` in document order. */
function precedes(first: Node, second: Node): boolean {
  return (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}

/** Asserts that `elements` are in this document order. */
function expectInOrder(elements: Node[]): void {
  for (let index = 1; index < elements.length; index += 1) {
    expect(precedes(elements[index - 1], elements[index]), `element ${index - 1} precedes element ${index}`).toBe(true);
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Screen 2 frame and project bar', () => {
  it('Screen 2 opens on a sample project without any request', async () => {
    // Arrange
    const requests = stubFetch(neverAnswer);

    // Act
    renderAt(`/p/${PROJECT_ID}`);
    const heading = await screen.findByRole('heading', { level: 1 });

    // Assert
    const banner = screen.getByRole('banner');
    const back = within(banner).getByRole('link', { name: 'Volver a la selección de proyecto' });
    expect(back.textContent).toBe('←');
    expect(back.getAttribute('href')).toBe('/');
    expect(banner.contains(heading)).toBe(true);
    expect(heading.textContent).toBe('acme-shop');
    expect(within(banner).getByText('PHP / Laravel · 170 aristas')).toBeDefined();
    expect(screen.queryByText('CODEMIND')).toBeNull();
    expect(screen.queryByText('Comprensión de repositorios con evidencia verificable')).toBeNull();

    const main = screen.getByRole('main');
    const field = within(main).getByRole('textbox', { name: 'Pregunta' });
    const send = within(main).getByRole('button', { name: 'Preguntar' });
    const label = within(main).getByText('Prueba:');
    const group = within(main).getByRole('group', { name: 'Prueba:' });
    const suggestions = within(group).getAllByRole('button');
    expect(suggestions.map((button) => button.textContent)).toEqual([Q1, Q3, Q4]);
    expectInOrder([field, send, label, group]);

    expect(screen.queryByRole('heading', { name: 'Respuesta' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Evidencia' })).toBeNull();
    expect(screen.queryByText(SEARCHING)).toBeNull();
    expect(screen.getAllByRole('status').map((status) => status.textContent)).toEqual(['']);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(requests).toHaveLength(0);
  });

  // Final-delivery review: such a project is looked up in the API first (router.test.tsx covers a
  // project the API describes and one it does not have); only when the API cannot describe it is it
  // shown by its id.
  it('A project outside the sample constant that the API cannot describe is shown by its id', async () => {
    // Arrange
    const requests = stubFetch(() => Promise.resolve(new Response('', { status: 500 })));

    // Act
    renderAt(`/p/${OTHER_PROJECT_ID}`);
    const heading = await screen.findByRole('heading', { level: 1 });

    // Assert
    expect(heading.textContent).toBe(OTHER_PROJECT_ID);
    const banner = screen.getByRole('banner');
    expect(within(banner).queryByText(/PHP/)).toBeNull();
    expect(within(banner).queryByText(/aristas/)).toBeNull();
    // No label of any language: the banner holds only the back arrow and the id.
    expect(banner.textContent).toBe(`←${OTHER_PROJECT_ID}`);
    const main = screen.getByRole('main');
    expect(within(main).getByRole('textbox', { name: 'Pregunta' })).toBeDefined();
    expect(within(main).queryByText('Prueba:')).toBeNull();
    expect(within(main).getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      'Preguntar',
    ]);
    expect(requests.map((request) => `${request.init?.method ?? 'GET'} ${String(request.url)}`)).toEqual([
      `GET /api/projects/${OTHER_PROJECT_ID}`,
    ]);
  });
});

describe('Question box', () => {
  it('A written question is sent trimmed', async () => {
    // Arrange
    const user = userEvent.setup();
    const written = '  ¿Qué hace OrderService?  ';
    const runs: Array<{ requests: RecordedRequest[]; field: HTMLElement; used: HTMLElement; focused: Element | null }> = [];

    // Act
    for (const via of ['enter', 'button'] as const) {
      const requests = stubFetch(neverAnswer);
      const { unmount } = await renderScreen2();
      const field = screen.getByRole('textbox', { name: 'Pregunta' });
      const button = screen.getByRole('button', { name: 'Preguntar' });
      await user.type(field, written);
      if (via === 'enter') {
        await user.keyboard('{Enter}');
      } else {
        await user.click(button);
      }
      runs.push({ requests: [...requests], field, used: via === 'enter' ? field : button, focused: document.activeElement });
      expect((field as HTMLInputElement).value).toBe(written);
      expect(field.getAttribute('aria-invalid')).toBeNull();
      unmount();
    }

    // Assert
    for (const { requests, used, focused } of runs) {
      expect(requests).toHaveLength(1);
      expect(requests[0].url).toBe(ASK_URL);
      expect(requests[0].init?.method).toBe('POST');
      expect(new Headers(requests[0].init?.headers).get('content-type')).toBe('application/json');
      expect(requests[0].init?.body).toBe('{"question":"¿Qué hace OrderService?"}');
      expect(focused).toBe(used);
    }
  });

  it('An invalid question is not sent', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();
    const field = screen.getByRole('textbox', { name: 'Pregunta' });
    const inputs = ['hola', '     ', '  hola  ', 'a'.repeat(501)];
    const afterEachSend: Array<Record<string, unknown>> = [];

    // Act
    for (const input of inputs) {
      await user.clear(field);
      await user.type(field, input);
      await user.keyboard('{Enter}');
      const describedBy = field.getAttribute('aria-describedby');
      const description = describedBy === null ? null : document.getElementById(describedBy);
      afterEachSend.push({
        requests: requests.length,
        invalid: field.getAttribute('aria-invalid'),
        descriptionRole: description?.getAttribute('role'),
        description: description?.textContent,
        alerts: screen.getAllByRole('alert').map((alert) => alert.textContent),
        focusOnField: document.activeElement === field,
        searching: screen.queryByText(SEARCHING) !== null,
      });
    }

    // Assert
    const expected = {
      requests: 0,
      invalid: 'true',
      descriptionRole: 'alert',
      description: INVALID,
      alerts: [INVALID],
      focusOnField: true,
      searching: false,
    };
    expect(afterEachSend).toEqual(inputs.map(() => expected));
  });

  it('Changing an invalid question clears the mark', async () => {
    // Arrange
    const user = userEvent.setup();
    const runs: Array<Record<string, unknown>> = [];

    // Act
    for (const change of ['type', 'suggestion'] as const) {
      const requests = stubFetch(neverAnswer);
      const { unmount } = await renderScreen2();
      const field = screen.getByRole('textbox', { name: 'Pregunta' });
      await user.type(field, 'hola');
      await user.keyboard('{Enter}');
      const markedBefore = field.getAttribute('aria-invalid') === 'true' && screen.queryByText(INVALID) !== null;
      if (change === 'type') {
        await user.type(field, 's');
      } else {
        await user.click(screen.getByRole('button', { name: Q3 }));
      }
      runs.push({
        markedBefore,
        invalid: field.getAttribute('aria-invalid'),
        describedBy: field.getAttribute('aria-describedby'),
        message: screen.queryByText(INVALID) !== null,
        bodies: requests.map((request) => request.init?.body),
      });
      unmount();
    }

    // Assert
    expect(runs).toEqual([
      { markedBefore: true, invalid: null, describedBy: null, message: false, bodies: [] },
      { markedBefore: true, invalid: null, describedBy: null, message: false, bodies: [`{"question":"${Q3}"}`] },
    ]);
  });

  it('Sending the same invalid question again announces the message again', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();
    const field = screen.getByRole('textbox', { name: 'Pregunta' });
    await user.type(field, 'hola');
    await user.keyboard('{Enter}');
    const before = screen.getByRole('alert');

    // Act
    await user.keyboard('{Enter}');

    // Assert
    const alerts = screen.getAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).not.toBe(before);
    expect(alerts[0].textContent).toBe(INVALID);
    expect(field.getAttribute('aria-invalid')).toBe('true');
    const describedBy = field.getAttribute('aria-describedby');
    expect(describedBy === null ? null : document.getElementById(describedBy)).toBe(alerts[0]);
    expect(document.activeElement).toBe(field);
    expect(requests).toHaveLength(0);
  });
});

describe('Suggested questions', () => {
  it('A suggested question is sent at once', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();
    const suggestion = screen.getByRole('button', { name: Q1 });

    // Act
    await user.click(suggestion);

    // Assert
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe(ASK_URL);
    expect(requests[0].init?.method).toBe('POST');
    expect(requests[0].init?.body).toBe(`{"question":"${Q1}"}`);
    expect((screen.getByRole('textbox', { name: 'Pregunta' }) as HTMLInputElement).value).toBe(Q1);
    expect(screen.getByRole('status').textContent).toBe(SEARCHING);
    expect(document.activeElement).toBe(suggestion);
  });
});

describe('Pending question', () => {
  it('Sending again while a question is pending sends no request', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();
    const field = screen.getByRole('textbox', { name: 'Pregunta' });

    // Act
    await user.click(screen.getByRole('button', { name: Q1 }));
    await user.click(screen.getByRole('button', { name: Q3 }));
    await user.click(field);
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Preguntar' }));

    // Assert
    expect(requests.map((request) => request.init?.body)).toEqual([`{"question":"${Q1}"}`]);
    expect((field as HTMLInputElement).value).toBe(Q1);
    expect(screen.getByRole('status').textContent).toBe(SEARCHING);
  });

  it('An invalid send while a question is pending changes nothing', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();
    const field = screen.getByRole('textbox', { name: 'Pregunta' });

    // Act
    await user.click(screen.getByRole('button', { name: Q1 }));
    await user.clear(field);
    await user.type(field, 'hola');
    await user.keyboard('{Enter}');

    // Assert
    expect(requests.map((request) => request.init?.body)).toEqual([`{"question":"${Q1}"}`]);
    expect((field as HTMLInputElement).value).toBe('hola');
    expect(field.getAttribute('aria-invalid')).toBeNull();
    expect(field.getAttribute('aria-describedby')).toBeNull();
    expect(screen.queryByText(INVALID)).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('status').textContent).toBe(SEARCHING);
  });

  it('A new question replaces what was shown', async () => {
    // Arrange
    const user = userEvent.setup();
    const firstAnswers: Array<{ answer: () => Promise<Response>; shown: () => Promise<unknown> }> = [
      { answer: answerWith(200, ANSWERED), shown: () => screen.findByRole('heading', { level: 2, name: 'Respuesta' }) },
      { answer: () => Promise.reject(new TypeError('fetch failed')), shown: () => screen.findByRole('alert') },
    ];
    const runs: Array<Record<string, unknown>> = [];

    // Act
    for (const { answer, shown } of firstAnswers) {
      stubFetch(answer);
      const { unmount } = await renderScreen2();
      await user.click(screen.getByRole('button', { name: Q1 }));
      await shown();
      const requests = stubFetch(neverAnswer);
      await user.click(screen.getByRole('button', { name: Q3 }));
      runs.push({
        requests: requests.length,
        status: screen.queryByRole('status')?.textContent,
        answer: screen.queryByRole('heading', { name: 'Respuesta' }) !== null,
        evidence: screen.queryByRole('heading', { name: 'Evidencia' }) !== null,
        previousStatements: screen.queryByText('El envío se suma al final.') !== null,
        alert: screen.queryByRole('alert') !== null,
      });
      unmount();
    }

    // Assert
    const replaced = { requests: 1, status: SEARCHING, answer: false, evidence: false, previousStatements: false, alert: false };
    expect(runs).toEqual([replaced, replaced]);
  });

  it('A pending question has no time limit of its own', async () => {
    // Arrange: only the page's timers are fake; React's scheduler keeps the real ones (design D30). The
    // press is a `fireEvent`: user-event waits on RTL's async wrapper, whose `setTimeout(0)` the fake
    // clock would never fire.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const requests = stubFetch(neverAnswer);
    renderAt(`/p/${PROJECT_ID}`);

    // Act
    fireEvent.click(screen.getByRole('button', { name: Q1 }));
    await act(() => vi.advanceTimersByTimeAsync(120_000));

    // Assert
    expect(screen.getByRole('status').textContent).toBe(SEARCHING);
    expect(requests).toHaveLength(1);
    expect(requests[0].init?.signal?.aborted).toBe(false);
  });

  it('Leaving the page aborts the pending question', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();

    // Act
    await user.click(screen.getByRole('button', { name: Q1 }));
    await user.click(screen.getByRole('link', { name: 'Volver a la selección de proyecto' }));
    await screen.findByRole('heading', { level: 1, name: 'Elige un proyecto para explorar' });

    // Assert
    const askRequest = requests.find((request) => request.url === ASK_URL);
    expect(askRequest?.init?.signal?.aborted).toBe(true);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('Answer with typed and verified statements', () => {
  it('An answered question shows the answer, its statements and its evidence', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(answerWith(200, ANSWERED));
    await renderScreen2();
    const suggestion = screen.getByRole('button', { name: Q1 });

    // Act
    await user.click(suggestion);
    const answerHeading = await screen.findByRole('heading', { level: 2, name: 'Respuesta' });

    // Assert
    const paragraph = answerHeading.nextElementSibling;
    expect(paragraph?.tagName).toBe('P');
    expect(paragraph?.textContent).toBe('El precio final se calcula en PriceCalculator::compute().');
    expect(Array.from(paragraph?.querySelectorAll('code') ?? [], (code) => code.textContent)).toEqual([
      'PriceCalculator::compute()',
    ]);

    const orderedLists = screen.getAllByRole('list').filter((list) => list.tagName === 'OL');
    expect(orderedLists).toHaveLength(1);
    const items = within(orderedLists[0]).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(Array.from(items[0].querySelectorAll('code'), (code) => code.textContent)).toEqual(['compute()']);
    expect(within(items[0]).getByText('HECHO')).toBeDefined();
    expect(within(items[0]).getByText('verificado')).toBeDefined();
    expect(within(items[0]).getByText('Evidencia: ev-1')).toBeDefined();
    expect(within(items[1]).getByText('INFERIDO')).toBeDefined();
    expect(within(items[1]).getByText('sin verificar')).toBeDefined();
    expect(within(items[1]).getByText('Evidencia: ev-1, ev-2')).toBeDefined();
    for (const icon of ['●', '✓', '⚠', '○']) {
      const nodes = textNodesWith(orderedLists[0], icon);
      expect(nodes.length, `icon ${icon} is shown`).toBeGreaterThan(0);
      for (const node of nodes) {
        expect(node.parentElement?.closest('[aria-hidden="true"]'), `icon ${icon} is hidden`).not.toBeNull();
      }
    }

    const evidenceHeading = screen.getByRole('heading', { level: 2, name: 'Evidencia' });
    expect(precedes(orderedLists[0], evidenceHeading)).toBe(true);
    expect(screen.getAllByRole('status').map((status) => status.textContent)).toEqual(['Respuesta recibida.']);
    expect(screen.queryByText(SEARCHING)).toBeNull();
    expect(document.activeElement).toBe(suggestion);
  });

  it('Every combination of type and verification is labelled', async () => {
    // Arrange
    const user = userEvent.setup();
    const combinations: Array<[AskStatement['type'], AskStatement['verification']]> = [
      ['FACT', 'entailed'],
      ['FACT', 'cited'],
      ['INFERENCE', 'entailed'],
      ['INFERENCE', 'cited'],
    ];
    const statements = combinations.map(([type, verification], index) => ({
      text: `Afirmación ${index + 1}.`,
      type,
      verification,
      evidenceIds: index < 3 ? ['ev-1'] : [],
    }));
    stubFetch(answerWith(200, { ...ANSWERED, statements }));
    await renderScreen2();

    // Act
    await user.click(screen.getByRole('button', { name: Q1 }));
    await screen.findByRole('heading', { level: 2, name: 'Respuesta' });

    // Assert
    const orderedList = screen.getAllByRole('list').find((list) => list.tagName === 'OL');
    const items = within(orderedList as HTMLElement).getAllByRole('listitem');
    const labels = items.map((item) => [
      ['HECHO', 'INFERIDO'].filter((label) => within(item).queryByText(label) !== null),
      ['verificado', 'sin verificar'].filter((label) => within(item).queryByText(label) !== null),
      within(item).queryByText(/^Evidencia:/)?.textContent ?? null,
    ]);
    expect(labels).toEqual([
      [['HECHO'], ['verificado'], 'Evidencia: ev-1'],
      [['HECHO'], ['sin verificar'], 'Evidencia: ev-1'],
      [['INFERIDO'], ['verificado'], 'Evidencia: ev-1'],
      [['INFERIDO'], ['sin verificar'], null],
    ]);
  });

  it('Markup in an answer is shown as text', async () => {
    // Arrange
    const user = userEvent.setup();
    const markupAnswer: AskAnswered = {
      ...ANSWERED,
      answer: 'Usa <b>negrita</b> y `<i>x</i>`.',
      statements: [{ text: '<img src=x onerror=alert(1)>', type: 'FACT', verification: 'entailed', evidenceIds: ['ev-1'] }],
    };
    stubFetch(answerWith(200, markupAnswer));
    await renderScreen2();

    // Act
    await user.click(screen.getByRole('button', { name: Q1 }));
    const answerHeading = await screen.findByRole('heading', { level: 2, name: 'Respuesta' });

    // Assert
    const paragraph = answerHeading.nextElementSibling;
    expect(paragraph?.textContent).toBe('Usa <b>negrita</b> y <i>x</i>.');
    expect(paragraph?.querySelector('code')?.textContent).toBe('<i>x</i>');
    const orderedList = screen.getAllByRole('list').find((list) => list.tagName === 'OL');
    expect(orderedList?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(screen.getByRole('main').querySelectorAll('b, i, img')).toHaveLength(0);
  });
});

describe('Expandable evidence', () => {
  it('Evidence expands and collapses with a pointer', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(answerWith(200, ANSWERED));
    await renderScreen2();
    await user.click(screen.getByRole('button', { name: Q1 }));
    const first = await screen.findByRole('button', { name: EV1_NAME });
    const second = screen.getByRole('button', { name: EV2_NAME });
    const before = {
      expanded: [first.getAttribute('aria-expanded'), second.getAttribute('aria-expanded')],
      pre: document.querySelectorAll('pre').length,
    };

    // Act
    await user.click(first);
    const afterOne = {
      expanded: first.getAttribute('aria-expanded'),
      pre: Array.from(document.querySelectorAll('pre'), (pre) => pre.textContent),
    };
    await user.click(first);
    const afterTwo = { expanded: first.getAttribute('aria-expanded'), pre: document.querySelectorAll('pre').length };

    // Assert
    expect(before).toEqual({ expanded: ['false', 'false'], pre: 0 });
    expect(afterOne).toEqual({ expanded: 'true', pre: [EV1_EXCERPT] });
    expect(afterTwo).toEqual({ expanded: 'false', pre: 0 });
  });

  it('Evidence expands with the keyboard, one item at a time', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(answerWith(200, ANSWERED));
    await renderScreen2();
    await user.click(screen.getByRole('button', { name: Q1 }));
    const first = await screen.findByRole('button', { name: EV1_NAME });
    const second = screen.getByRole('button', { name: EV2_NAME });

    // Act
    const maxTabs = document.querySelectorAll('a, button, input, select, textarea, [tabindex]').length + 1;
    for (let presses = 0; presses < maxTabs && document.activeElement !== second; presses += 1) {
      await user.tab();
    }
    const focusedByKeyboard = document.activeElement === second;
    await user.keyboard('{Enter}');
    const afterEnter = {
      second: second.getAttribute('aria-expanded'),
      first: first.getAttribute('aria-expanded'),
      pre: Array.from(document.querySelectorAll('pre'), (pre) => pre.textContent),
    };
    await user.keyboard('[Space]');
    const afterSpace = { second: second.getAttribute('aria-expanded'), pre: document.querySelectorAll('pre').length };

    // Assert
    expect(focusedByKeyboard).toBe(true);
    expect(afterEnter).toEqual({ second: 'true', first: 'false', pre: [EV2_EXCERPT] });
    expect(afterSpace).toEqual({ second: 'false', pre: 0 });
  });

  it('Repeated evidence is listed as received', async () => {
    // Arrange
    const user = userEvent.setup();
    const excerpt = "    public function created(Order $order): void\n    {\n        event(new OrderCreated($order));\n    }";
    const repeated = { file: 'app/Observers/OrderObserver.php', startLine: 14, endLine: 28, excerpt };
    stubFetch(
      answerWith(200, {
        ...ANSWERED,
        statements: [{ text: 'OrderObserver lanza un evento.', type: 'FACT', verification: 'entailed', evidenceIds: ['ev-1', 'ev-2'] }],
        evidence: [
          { id: 'ev-1', ...repeated },
          { id: 'ev-2', ...repeated },
        ],
      }),
    );
    await renderScreen2();

    // Act
    await user.click(screen.getByRole('button', { name: Q4 }));
    const evidenceHeading = await screen.findByRole('heading', { level: 2, name: 'Evidencia' });
    const evidenceList = evidenceHeading.nextElementSibling as HTMLElement;
    const buttons = within(evidenceList).getAllByRole('button');
    await user.click(buttons[1]);

    // Assert
    expect(within(evidenceList).getAllByRole('listitem')).toHaveLength(2);
    expect(buttons.map((button) => button.textContent?.replace(/^[▸▾]/, ''))).toEqual([
      'ev-1 · app/Observers/OrderObserver.php:14-28',
      'ev-2 · app/Observers/OrderObserver.php:14-28',
    ]);
    expect(screen.getByRole('button', { name: 'ev-1 · app/Observers/OrderObserver.php:14-28' })).toBe(buttons[0]);
    expect(screen.getByRole('button', { name: 'ev-2 · app/Observers/OrderObserver.php:14-28' })).toBe(buttons[1]);
    expect(buttons[1].getAttribute('aria-expanded')).toBe('true');
    expect(buttons[0].getAttribute('aria-expanded')).toBe('false');
  });
});

describe('Accessibility of Screen 2', () => {
  it('The tab order follows question, suggestions and evidence', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(answerWith(200, ANSWERED));
    await renderScreen2();
    await user.click(screen.getByRole('button', { name: Q1 }));
    await screen.findByRole('heading', { level: 2, name: 'Respuesta' });
    (document.activeElement as HTMLElement).blur();
    const startsOnBody = document.activeElement === document.body;
    const expected = [
      screen.getByRole('link', { name: 'Volver a la selección de proyecto' }),
      screen.getByRole('textbox', { name: 'Pregunta' }),
      screen.getByRole('button', { name: 'Preguntar' }),
      screen.getByRole('button', { name: Q1 }),
      screen.getByRole('button', { name: Q3 }),
      screen.getByRole('button', { name: Q4 }),
      screen.getByRole('button', { name: EV1_NAME }),
      screen.getByRole('button', { name: EV2_NAME }),
    ];

    // Act
    const visited: Array<Element | null> = [];
    for (let presses = 0; presses < 8; presses += 1) {
      await user.tab();
      visited.push(document.activeElement);
    }

    // Assert
    expect(startsOnBody).toBe(true);
    expect(visited).toEqual(expected);
  });

  it('The result states add no tab stop', async () => {
    // Arrange
    const user = userEvent.setup();
    const results: Array<{ answer: () => Promise<Response>; shown: () => Promise<unknown> }> = [
      { answer: answerWith(200, ANSWERED), shown: () => screen.findByRole('heading', { level: 2, name: 'Respuesta' }) },
      {
        answer: answerWith(200, { answer: 'UNKNOWN', reason: 'no-anchor', statements: [], evidence: [] }),
        shown: () => screen.findByRole('heading', { level: 2, name: 'Sin respuesta verificada' }),
      },
      {
        answer: answerWith(200, { answer: 'UNKNOWN', reason: 'llm-required', message: 'set LLM_*', statements: [], evidence: [] }),
        shown: () => screen.findByRole('heading', { level: 2, name: 'Hace falta un modelo de lenguaje' }),
      },
      {
        answer: answerWith(429, { error: { code: 'BUDGET_EXHAUSTED', message: 'the daily LLM budget is exhausted', details: { cacheOnly: true } } }),
        shown: () => screen.findByRole('alert'),
      },
      { answer: () => Promise.reject(new TypeError('fetch failed')), shown: () => screen.findByRole('alert') },
    ];
    const runs: Array<{ focusOnPressed: boolean; stops: Element[]; evidence: Element[] }> = [];

    // Act
    for (const { answer, shown } of results) {
      stubFetch(answer);
      const { unmount } = await renderScreen2();
      const suggestion = screen.getByRole('button', { name: Q3 });
      await user.click(suggestion);
      await shown();
      const main = screen.getByRole('main');
      const group = within(main).getByRole('group', { name: 'Prueba:' });
      const stops = Array.from(main.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')).filter(
        (element) => precedes(group, element) && !group.contains(element),
      );
      const evidence = [EV1_NAME, EV2_NAME].flatMap((name) => screen.queryAllByRole('button', { name }));
      runs.push({ focusOnPressed: document.activeElement === suggestion, stops, evidence });
      unmount();
    }

    // Assert
    expect(runs.map(({ focusOnPressed }) => focusOnPressed)).toEqual([true, true, true, true, true]);
    expect(runs[0].evidence).toHaveLength(2);
    expect(runs[0].stops).toEqual(runs[0].evidence);
    expect(runs.slice(1).map(({ stops }) => stops)).toEqual([[], [], [], []]);
  });
});

describe('Screen reader announcements of Screen 2', () => {
  it('The pending text is not read twice', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(neverAnswer);
    await renderScreen2();

    // Act
    await user.click(screen.getByRole('button', { name: Q1 }));

    // Assert
    const statuses = screen.getAllByRole('status');
    expect(statuses.map((status) => status.textContent)).toEqual([SEARCHING]);
    const nodes = textNodesWith(document.body, SEARCHING);
    expect(nodes).toHaveLength(2);
    const [inStatus, hidden] = statuses[0].contains(nodes[0]) ? nodes : [nodes[1], nodes[0]];
    expect(statuses[0].contains(inStatus)).toBe(true);
    expect(statuses[0].contains(hidden)).toBe(false);
    expect(hidden.parentElement?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('The status region announces every outcome', async () => {
    // Arrange
    const user = userEvent.setup();
    const bodies: Array<[number, unknown]> = [
      [200, ANSWERED],
      [200, { answer: 'UNKNOWN', reason: 'no-anchor', statements: [], evidence: [] }],
      [200, { answer: 'UNKNOWN', reason: 'llm-required', message: 'set LLM_*', statements: [], evidence: [] }],
      [429, { error: { code: 'BUDGET_EXHAUSTED', message: 'the daily LLM budget is exhausted', details: { cacheOnly: true } } }],
    ];
    let answered = 0;
    stubFetch(() => {
      const [status, body] = bodies[answered];
      answered += 1;
      return Promise.resolve(new Response(JSON.stringify(body), { status }));
    });
    await renderScreen2();
    const region = screen.getByRole('status');
    const texts: Array<string | null> = [];
    const sameRegion: boolean[] = [];
    const read = (): void => {
      const statuses = screen.getAllByRole('status');
      sameRegion.push(statuses.length === 1 && statuses[0] === region);
      texts.push(region.textContent);
    };
    const field = screen.getByRole('textbox', { name: 'Pregunta' });
    const writeAndSend = async (text: string): Promise<void> => {
      await user.clear(field);
      await user.type(field, text);
      await user.keyboard('{Enter}');
    };

    // Act
    read();
    await user.click(screen.getByRole('button', { name: Q1 }));
    await screen.findByRole('heading', { level: 2, name: 'Respuesta' });
    read();
    await writeAndSend('hola');
    await screen.findByRole('alert');
    read();
    await writeAndSend('¿Por qué existe legacy_ref?');
    await screen.findByRole('heading', { level: 2, name: 'Sin respuesta verificada' });
    read();
    await writeAndSend('¿Qué hace OrderService?');
    await screen.findByRole('heading', { level: 2, name: 'Hace falta un modelo de lenguaje' });
    read();
    await user.click(screen.getByRole('button', { name: Q3 }));
    await screen.findByRole('alert');
    read();

    // Assert
    expect(answered).toBe(4);
    expect(texts).toEqual([
      '',
      'Respuesta recibida.',
      'Respuesta recibida.',
      'Sin respuesta verificada.',
      'Hace falta un modelo de lenguaje.',
      '',
    ]);
    expect(sameRegion).toEqual([true, true, true, true, true, true]);
  });
});

/** Asserts that every text of `texts` is in `text`, in this order. */
function expectTextsInOrder(text: string, texts: string[]): void {
  const positions = texts.map((part) => text.indexOf(part));
  texts.forEach((part, index) => expect(positions[index], `«${part}» is shown`).toBeGreaterThanOrEqual(0));
  for (let index = 1; index < texts.length; index += 1) {
    expect(positions[index], `«${texts[index - 1]}» comes before «${texts[index]}»`).toBeGreaterThan(positions[index - 1]);
  }
}

/**
 * Presses Q1 with `fetch` answering `answer`, and waits for the region «Uso».
 *
 * @returns The region and the unmount of the render, to run again.
 */
async function usageRegionOf(answer: AskAnswered): Promise<{ region: HTMLElement; unmount: () => void }> {
  const user = userEvent.setup();
  stubFetch(answerWith(200, answer));
  const { unmount } = await renderScreen2();
  await user.click(screen.getByRole('button', { name: Q1 }));
  return { region: await screen.findByRole('region', { name: 'Uso' }), unmount };
}

describe('Usage panel', () => {
  it('An answer from the model shows its usage panel', async () => {
    // Arrange
    const answer = ANSWERED;

    // Act
    const { region } = await usageRegionOf(answer);

    // Assert
    expect(within(region).getByRole('heading', { level: 2, name: 'Uso' })).toBeDefined();
    const evidenceHeading = screen.getByRole('heading', { level: 2, name: 'Evidencia' });
    expectInOrder([
      evidenceHeading,
      screen.getByRole('button', { name: EV1_NAME }),
      screen.getByRole('button', { name: EV2_NAME }),
      region,
    ]);
    expectTextsInOrder(region.textContent ?? '', [
      'Confianza',
      '0.71',
      `4${NBSP}812 tokens`,
      '$0.014',
      '2.1 s',
      'ahorro 88 % vs bruto',
      'sin caché',
      `41${NBSP}200 tokens sin selección de contexto → 4${NBSP}000 con CODEMIND`,
      'Caché del proyecto: 40 % de aciertos (4 de 10 consultas)',
    ]);
    expect((region.textContent ?? '').endsWith('Caché del proyecto: 40 % de aciertos (4 de 10 consultas)')).toBe(true);
    const separators = textNodesWith(region, '·');
    expect(separators.length).toBeGreaterThan(0);
    for (const separator of separators) {
      expect(separator.parentElement?.closest('[aria-hidden="true"]'), 'the separator is hidden').not.toBeNull();
    }
    expect(region.querySelectorAll('a, button, input')).toHaveLength(0);
  });

  it('A cache hit shows its usage panel', async () => {
    // Arrange
    const cacheHit: AskAnswered = {
      ...ANSWERED,
      confidence: 0.7772998611746911,
      usage: {
        ...ANSWERED.usage,
        inputTokens: 0,
        outputTokens: 0,
        baselineTokens: 7_123,
        savingsPct: -41.1,
        costUsd: 0,
        latencyMs: 12,
        cacheHit: true,
        projectCache: { queries: 1, cacheHits: 1, hitRatePct: 100 },
      },
    };

    // Act
    const { region } = await usageRegionOf(cacheHit);

    // Assert
    const text = region.textContent ?? '';
    expectTextsInOrder(text, [
      'Confianza',
      '0.78',
      '0 tokens',
      '$0',
      '12 ms',
      'sin ahorro vs bruto en la respuesta original',
      'caché ✓',
      `7${NBSP}123 tokens sin selección de contexto; esta consulta se sirvió desde la caché, sin llamar al modelo`,
      'Caché del proyecto: 100 % de aciertos (1 de 1 consulta)',
    ]);
    const ticks = textNodesWith(region, '✓');
    expect(ticks).toHaveLength(1);
    expect(ticks[0].parentElement?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(text).not.toContain('sin caché');
    expect(text).not.toContain('ahorro 100');
  });

  it('No saving is not shown as a saving', async () => {
    // Arrange
    const runs: string[] = [];

    // Act
    for (const savingsPct of [-24.9, 0]) {
      const { region, unmount } = await usageRegionOf({ ...ANSWERED, usage: { ...ANSWERED.usage, savingsPct } });
      runs.push(region.textContent ?? '');
      unmount();
    }

    // Assert
    expect(runs).toHaveLength(2);
    for (const region of runs) {
      // The project cache line holds «%» (DIS-69): the check covers the text before it.
      const text = region.slice(0, region.indexOf('Caché del proyecto'));
      expect(text).toContain('sin ahorro vs bruto');
      expect(text).not.toContain('ahorro -');
      expect(text).not.toContain('ahorro 0');
      expect(text).not.toContain('%');
    }
  });

  // DIS-69 (change cache-hit-rate, specs/ask-page/spec.md → "Usage panel").
  it('A project without logged queries shows no hit rate', async () => {
    // Arrange
    const answer: AskAnswered = {
      ...ANSWERED,
      usage: { ...ANSWERED.usage, projectCache: { queries: 0, cacheHits: 0, hitRatePct: null } },
    };

    // Act
    const { region } = await usageRegionOf(answer);

    // Assert
    const text = region.textContent ?? '';
    expect(text.endsWith('Caché del proyecto: sin consultas')).toBe(true);
    expect(text).not.toContain('de aciertos');
    expect(text).not.toContain('null');
    expect(region.querySelectorAll('a, button, input')).toHaveLength(0);
  });
});

/** The sentence of the state without evidence for `no-anchor`. */
const NO_ANCHOR_SENTENCE =
  'La pregunta no nombra nada que CODEMIND encuentre en el código de este proyecto (ningún símbolo ni fichero), así que no hay evidencia en la que apoyar una respuesta. CODEMIND prefiere no inventarla.';

/** The heading of the state without evidence. */
const NO_VERIFIED_ANSWER = 'Sin respuesta verificada';

/** An `UNKNOWN` body of the API with `reason` and, when given, `message`. */
function unknownBody(reason: string, message?: string): Record<string, unknown> {
  return { answer: 'UNKNOWN', reason, ...(message === undefined ? {} : { message }), statements: [], evidence: [] };
}

/** Writes `question` in the field of Screen 2 and presses Enter. */
async function askInField(user: ReturnType<typeof userEvent.setup>, question: string): Promise<HTMLElement> {
  const field = screen.getByRole('textbox', { name: 'Pregunta' });
  await user.clear(field);
  await user.type(field, question);
  await user.keyboard('{Enter}');
  return field;
}

/** Every button of the main landmark that comes after the group «Prueba:». */
function buttonsAfterSuggestions(): HTMLElement[] {
  const main = screen.getByRole('main');
  const group = within(main).getByRole('group', { name: 'Prueba:' });
  return within(main)
    .queryAllByRole('button')
    .filter((button) => precedes(group, button) && !group.contains(button));
}

/** The heading of the configuration notice of `llm-required`. */
const LLM_REQUIRED = 'Hace falta un modelo de lenguaje';

/** The paragraph of the configuration notice, as text. */
const LLM_REQUIRED_PARAGRAPH =
  'La API está en modo evaluación: solo responde las preguntas que tiene en caché. Para preguntas libres, configura las variables LLM_* de la API y reiníciala.';

/** The line of the configuration notice for a project with suggested questions. */
const SUGGESTIONS_STILL_ANSWER = 'Las preguntas sugeridas siguen respondiendo desde la caché.';

/** The `message` the API sends with `llm-required` in evaluation mode. */
const LLM_REQUIRED_MESSAGE = 'evaluation mode (cache-only): set LLM_* to enable free-form asks';

/** The paragraph of the configuration notice: the one that holds a `code` element. */
function llmRequiredParagraph(heading: HTMLElement): HTMLElement | undefined {
  const notice = heading.parentElement as HTMLElement;
  return Array.from(notice.querySelectorAll('p')).find((paragraph) => paragraph.querySelector('code') !== null);
}

describe('UNKNOWN states', () => {
  it('An UNKNOWN without anchors explains that there is no evidence', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(answerWith(200, unknownBody('no-anchor')));
    await renderScreen2();

    // Act
    const field = await askInField(user, '¿Por qué existe legacy_ref?');
    const heading = await screen.findByRole('heading', { level: 2, name: NO_VERIFIED_ANSWER });

    // Assert
    expectInOrder([heading, screen.getByText(NO_ANCHOR_SENTENCE), screen.getByText('Motivo: no-anchor')]);
    const circles = textNodesWith(document.body, '○');
    expect(circles.length).toBeGreaterThan(0);
    for (const circle of circles) {
      expect(circle.parentElement?.closest('[aria-hidden="true"]'), 'the ○ is hidden').not.toBeNull();
    }
    expect(screen.queryByRole('heading', { name: 'Respuesta' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Evidencia' })).toBeNull();
    expect(document.querySelector('ol')).toBeNull();
    expect(screen.queryByRole('region', { name: 'Uso' })).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(buttonsAfterSuggestions()).toEqual([]);
    expect(document.activeElement).toBe(field);
  });

  it('Every other reason without evidence has its own sentence', async () => {
    // Arrange
    const user = userEvent.setup();
    const sentences: Record<string, string> = {
      'over-budget': 'Ningún fragmento de código relevante cabe en el presupuesto de tokens de la consulta.',
      'invalid-model-output': 'El modelo devolvió una respuesta con un formato no válido y se ha descartado.',
      'no-evidence': 'El modelo no dio ninguna afirmación apoyada en evidencia.',
      'broken-evidence': 'Ninguna cita del modelo coincide con el código del proyecto y se ha descartado la respuesta.',
      'a-future-reason': 'CODEMIND no ha encontrado evidencia suficiente para dar una respuesta verificada.',
    };
    const runs: Array<Record<string, unknown>> = [];

    // Act
    for (const reason of Object.keys(sentences)) {
      // `a-future-reason` is not an `UnknownReason`: the double sends it as JSON, as a newer API would.
      stubFetch(answerWith(200, unknownBody(reason)));
      const { unmount } = await renderScreen2();
      await user.click(screen.getByRole('button', { name: Q3 }));
      const heading = await screen.findByRole('heading', { level: 2, name: NO_VERIFIED_ANSWER });
      const sentence = screen.queryByText(sentences[reason]);
      const motive = screen.queryByText(`Motivo: ${reason}`);
      runs.push({
        reason,
        sentence: sentence !== null,
        motive: motive !== null,
        inOrder: sentence !== null && motive !== null && precedes(heading, sentence) && precedes(sentence, motive),
        alert: screen.queryByRole('alert') !== null,
      });
      unmount();
    }

    // Assert
    expect(runs).toEqual(
      Object.keys(sentences).map((reason) => ({ reason, sentence: true, motive: true, inOrder: true, alert: false })),
    );
  });

  it('An UNKNOWN that needs a language model shows the configuration notice', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(answerWith(200, unknownBody('llm-required', LLM_REQUIRED_MESSAGE)));
    await renderScreen2();

    // Act
    const field = await askInField(user, '¿Qué hace OrderService?');
    const heading = await screen.findByRole('heading', { level: 2, name: LLM_REQUIRED });

    // Assert
    const paragraph = llmRequiredParagraph(heading);
    expect(paragraph?.textContent).toBe(LLM_REQUIRED_PARAGRAPH);
    expect(Array.from(paragraph?.querySelectorAll('code') ?? [], (code) => code.textContent)).toEqual(['LLM_*']);
    const apiMessage = screen.getByText(`Mensaje de la API: ${LLM_REQUIRED_MESSAGE}`);
    expectInOrder([heading, paragraph as HTMLElement, screen.getByText(SUGGESTIONS_STILL_ANSWER), apiMessage]);
    expect(screen.queryByText(NO_VERIFIED_ANSWER)).toBeNull();
    expect(screen.queryByText(/Motivo:/)).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Respuesta' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Uso' })).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it('The configuration notice of a project without suggested questions', async () => {
    // Arrange
    const user = userEvent.setup();
    stubFetch(answerWith(200, unknownBody('llm-required')));
    renderAt(`/p/${OTHER_PROJECT_ID}`);
    await screen.findByRole('heading', { level: 1, name: OTHER_PROJECT_ID });

    // Act
    await askInField(user, '¿Qué hace OrderService?');
    const heading = await screen.findByRole('heading', { level: 2, name: LLM_REQUIRED });

    // Assert
    expect(llmRequiredParagraph(heading)?.textContent).toBe(LLM_REQUIRED_PARAGRAPH);
    expect(screen.queryByText(SUGGESTIONS_STILL_ANSWER)).toBeNull();
    expect(screen.queryByText(/Mensaje de la API:/)).toBeNull();
  });

  it('Texts of the API in a state are shown as text', async () => {
    // Arrange
    const user = userEvent.setup();
    const markup = '<img src=x onerror=alert(1)>';
    stubFetch(answerWith(200, unknownBody('llm-required', markup)));
    await renderScreen2();

    // Act
    await askInField(user, '¿Qué hace OrderService?');
    const heading = await screen.findByRole('heading', { level: 2, name: LLM_REQUIRED });

    // Assert
    const notice = heading.parentElement as HTMLElement;
    expect(within(notice).getByText(`Mensaje de la API: ${markup}`).textContent).toBe(`Mensaje de la API: ${markup}`);
    expect(screen.getByRole('main').querySelectorAll('img')).toHaveLength(0);
  });
});

/** The first line of every failure alert. */
const FAILED = 'No se ha podido obtener la respuesta.';

/** A body in the API's error format. */
function errorBody(code: string, message: string, details: Record<string, unknown>): Record<string, unknown> {
  return { error: { code, message, details } };
}

/**
 * Presses Q3 with `fetch` answering `answer`, waits for the alert, and reads what the spec pins.
 *
 * @returns The texts of the alert's paragraphs, and what else the screen shows.
 */
async function alertAfterQ3(answer: () => Promise<Response>): Promise<Record<string, unknown>> {
  const user = userEvent.setup();
  stubFetch(answer);
  const { unmount } = await renderScreen2();
  const suggestion = screen.getByRole('button', { name: Q3 });
  await user.click(suggestion);
  const alert = await screen.findByRole('alert');
  const shown = {
    lines: Array.from(alert.querySelectorAll('p'), (paragraph) => paragraph.textContent),
    alerts: screen.getAllByRole('alert').length,
    buttons: within(alert).queryAllByRole('button').length,
    answer: screen.queryByRole('heading', { name: 'Respuesta' }) !== null,
    status: screen.getByRole('status').textContent,
    focusOnPressed: document.activeElement === suggestion,
    italics: screen.getByRole('main').querySelectorAll('i').length,
    warningIconHidden: textNodesWith(alert, '⚠').map((icon) => icon.parentElement?.closest('[aria-hidden="true"]') !== null),
  };
  unmount();
  return shown;
}

describe('Error, rate-limit and budget notices', () => {
  it('An exhausted budget says the cached questions still answer', async () => {
    // Arrange
    const message = 'the daily LLM budget is exhausted';
    const withReset = { spentUsd: 5, dailyBudgetUsd: 5, resetsAt: '2026-10-20T00:00:00.000Z', cacheOnly: true };

    // Act
    const runs = [
      await alertAfterQ3(answerWith(429, errorBody('BUDGET_EXHAUSTED', message, withReset))),
      await alertAfterQ3(answerWith(429, errorBody('BUDGET_EXHAUSTED', message, { cacheOnly: true }))),
    ];

    // Assert
    const shown = { alerts: 1, buttons: 0, answer: false, status: '', focusOnPressed: true, italics: 0, warningIconHidden: [true] };
    const budgetLines = [
      FAILED,
      'Se ha agotado el presupuesto diario del modelo de lenguaje.',
      'Las preguntas que ya están en caché siguen respondiendo, sin coste.',
    ];
    expect(runs).toEqual([
      {
        ...shown,
        lines: [...budgetLines, 'El presupuesto se renueva el 2026-10-20 a las 00:00 UTC.', 'Código: BUDGET_EXHAUSTED.'],
      },
      { ...shown, lines: [...budgetLines, 'Código: BUDGET_EXHAUSTED.'] },
    ]);
  });

  it('A rate limit says how long to wait', async () => {
    // Arrange
    const message = 'too many requests';

    // Act
    const runs = [
      await alertAfterQ3(answerWith(429, errorBody('RATE_LIMITED', message, { retryAfterSeconds: 42 }))),
      await alertAfterQ3(answerWith(429, errorBody('RATE_LIMITED', message, {}))),
    ];

    // Assert
    const lines = (wait: string): string[] => [FAILED, 'Demasiadas peticiones seguidas a la API.', wait, 'Código: RATE_LIMITED.'];
    expect(runs.map((run) => run.lines)).toEqual([
      lines('Espera 42 s y vuelve a preguntar.'),
      lines('Espera un momento y vuelve a preguntar.'),
    ]);
    for (const run of runs) {
      expect((run.lines as string[]).join(' ')).not.toContain('caché');
      expect(run.focusOnPressed).toBe(true);
    }
  });

  it('An API error names its code', async () => {
    // Arrange
    const errors: Array<{ status: number; code: string; sentence?: string }> = [
      {
        status: 404,
        code: 'PROJECT_NOT_FOUND',
        sentence: 'La API no tiene este proyecto: vuelve a la selección de proyecto o indéxalo con la CLI.',
      },
      {
        status: 503,
        code: 'LLM_UNAVAILABLE',
        sentence: 'El modelo de lenguaje no responde; las preguntas en caché siguen respondiendo.',
      },
      { status: 503, code: 'SOURCE_UNAVAILABLE', sentence: 'La API no puede leer el código del proyecto.' },
      { status: 500, code: 'INTERNAL' },
      { status: 500, code: '<i>X</i>' },
    ];
    const runs: Array<Record<string, unknown>> = [];

    // Act
    for (const { status, code } of errors) {
      runs.push(await alertAfterQ3(answerWith(status, errorBody(code, 'an error of the API', {}))));
    }

    // Assert
    expect(runs.map(({ lines, buttons, italics }) => ({ lines, buttons, italics }))).toEqual(
      errors.map(({ code, sentence }) => ({
        lines: [FAILED, ...(sentence === undefined ? [] : [sentence]), `Código: ${code}.`],
        buttons: 0,
        italics: 0,
      })),
    );
  });

  it('An unavailable API says so', async () => {
    // Arrange
    const failures: Array<() => Promise<Response>> = [
      () => Promise.reject(new TypeError('fetch failed')),
      () => Promise.resolve(new Response('', { status: 500 })),
    ];

    // Act
    const runs: Array<Record<string, unknown>> = [];
    for (const failure of failures) {
      runs.push(await alertAfterQ3(failure));
    }

    // Assert
    expect(runs.map(({ lines, alerts, answer }) => ({ lines, alerts, answer }))).toEqual([
      { lines: [FAILED, 'La API de CODEMIND no responde.'], alerts: 1, answer: false },
      { lines: [FAILED, 'La API de CODEMIND no responde.'], alerts: 1, answer: false },
    ]);
  });
});

describe('Link to the impact screen', () => {
  it('Screen 2 links to the impact screen of its project', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();
    const link = screen.getByRole('link', { name: 'Analizar el impacto de un cambio' });
    const nav = screen.getByRole('navigation', { name: 'Navegación del proyecto' });
    const main = screen.getByRole('main');

    // Act
    const before = {
      inNav: nav.contains(link),
      afterMain: precedes(main, nav),
      outsideMain: !main.contains(link),
      target: link.getAttribute('href'),
    };
    await user.click(link);
    await screen.findByRole('textbox', { name: 'Cambio' });

    // Assert
    expect(before).toEqual({ inNav: true, afterMain: true, outsideMain: true, target: `/p/${PROJECT_ID}/impact` });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('acme-shop');
    expect(requests).toHaveLength(0);
  });

  it('Following the impact link aborts a pending question', async () => {
    // Arrange
    const user = userEvent.setup();
    const requests = stubFetch(neverAnswer);
    await renderScreen2();

    // Act
    await user.click(screen.getByRole('button', { name: Q1 }));
    await user.click(screen.getByRole('link', { name: 'Analizar el impacto de un cambio' }));
    await screen.findByRole('textbox', { name: 'Cambio' });

    // Assert
    expect(requests).toHaveLength(1);
    expect(requests[0].init?.signal?.aborted).toBe(true);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
