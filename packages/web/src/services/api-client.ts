/**
 * The typed client of the CODEMIND API (web-foundation; DIS-58 design D9, D10, D20).
 *
 * Every call uses a relative URL, so the page reaches the API from its own origin (the Vite proxy in
 * local development, design D8). The response types are declared once, here, and the contract test
 * `tests/unit/web/api-contract.spec.ts` makes `npm run typecheck` fail when they drift from the API's
 * schemas. This module never imports the API package. Every call (the health check, `ask` and `impact`)
 * accepts the caller's abort signal and rejects with its reason when the caller aborts (web-foundation,
 * "Cancellation by the caller"; DIS-14 design D1).
 *
 * @module
 */

/** The body of `GET /health`. */
export interface HealthResponse {
  /** Always `'ok'`: any other value is treated as an unavailable API. */
  status: 'ok';
}

/** The body of `GET /api/projects/{projectId}`: what the project bar shows of a project. */
export interface ProjectResponse {
  /** The project id. */
  id: string;
  /** The project's name. */
  name: string;
  /** The language identifier. */
  language: 'php' | 'typescript';
  /** The framework identifier, or `null` when none was detected. */
  framework: string | null;
  /** The edges of the last snapshot. */
  edgeCount: number;
}

/** The body of `POST /api/projects/{projectId}/ask`. */
export interface AskRequest {
  /** The question, 5 to 500 code points. */
  question: string;
  /** The token budget of the context pack; absent, the API's default. */
  tokenBudget?: number;
  /** Whether to answer from the answer cache; absent, the API's default (`true`). */
  useCache?: boolean;
}

/** A typed statement of an answered question. */
export interface AskStatement {
  /** The statement text. */
  text: string;
  /** Observed (`FACT`) or inferred (`INFERENCE`). */
  type: 'FACT' | 'INFERENCE';
  /** How the semantic check verified it. */
  verification: 'entailed' | 'cited';
  /** The public ids (`ev-1`, `ev-2`…) of the evidence it cites. */
  evidenceIds: string[];
}

/** One piece of evidence cited by an answered question. */
export interface AskEvidence {
  /** Public id, `ev-1`, `ev-2`… in evidence order. */
  id: string;
  /** Repository-relative path of the cited file. */
  file: string;
  /** First cited line, 1-based. */
  startLine: number;
  /** Last cited line, inclusive. */
  endLine: number;
  /** The cited lines. */
  excerpt: string;
}

/** The usage of an answered question (`readme.md` §4). */
export interface AskUsage {
  /** Input tokens of the whole answer. */
  inputTokens: number;
  /** Output tokens of the whole answer. */
  outputTokens: number;
  /** Tokens of the naive baseline the savings are measured against. */
  baselineTokens: number;
  /** How the baseline was estimated. */
  baselineEstimator: 'chars-div-4';
  /** Percentage saved against the baseline. */
  savingsPct: number;
  /** Cost of the answer in US dollars. */
  costUsd: number;
  /** Latency of the answer in milliseconds. */
  latencyMs: number;
  /** Whether the answer came from the answer cache. */
  cacheHit: boolean;
  /** The generation call. */
  generation: { inputTokens: number; outputTokens: number; costUsd: number };
  /** The verification calls. */
  verification: {
    calls: number;
    cacheHits: number;
    inputTokens: number;
    outputTokens: number;
    costUsd: number;
    latencyMs: number;
  };
  /**
   * The project's cache hit rate (DIS-69): its `explain` queries, those served from the cache and the
   * percentage with at most one decimal, `null` without queries.
   */
  projectCache: { queries: number; cacheHits: number; hitRatePct: number | null };
}

/** An answered question: the answer, its statements, the cited evidence, the confidence and the usage. */
export interface AskAnswered {
  /** The answer text. */
  answer: string;
  /** Its typed statements. */
  statements: AskStatement[];
  /** The cited evidence. */
  evidence: AskEvidence[];
  /** The confidence, from 0 to 1. */
  confidence: number;
  /** The usage. */
  usage: AskUsage;
}

/** Why the API answered `UNKNOWN`. */
export type UnknownReason =
  | 'no-anchor'
  | 'llm-required'
  | 'over-budget'
  | 'invalid-model-output'
  | 'no-evidence'
  | 'broken-evidence';

/** An honest `UNKNOWN`: no statement and no evidence. */
export interface AskUnknown {
  /** Discriminant. */
  answer: 'UNKNOWN';
  /** Why. */
  reason: UnknownReason;
  /** Only for `llm-required`. */
  message?: string;
  /** Always empty. */
  statements: never[];
  /** Always empty. */
  evidence: never[];
}

/** The `200` body of `POST /api/projects/{projectId}/ask`: an `UNKNOWN` or an answered question. */
export type AskResponse = AskUnknown | AskAnswered;

/** The body of `POST /api/projects/{projectId}/impact`. */
export interface ImpactRequest {
  /** The change in words, 5 to 500 code points. */
  change: string;
  /** How many hops of the graph to follow, 1 to 3; absent, the API's default (2). */
  maxHops?: number;
}

/** A component of `direct` or `indirect`: where it is, how sure the edge is and how far. */
export interface ImpactEntry {
  /** The symbol name; equal to the file for a file-level component. */
  symbol: string;
  /** Repository-relative path of the file. */
  file: string;
  /** Always `'graph'`: static analysis. */
  origin: 'graph';
  /** How sure the edge is. */
  resolution: 'exact' | 'heuristic';
  /** Hops from the anchor. */
  hops: number;
}

/** A test that covers the change. */
export interface ImpactTest {
  /** The symbol name; equal to the file for a file-level test. */
  symbol: string;
  /** Repository-relative path of the test file. */
  file: string;
  /** Always `'graph'`. */
  origin: 'graph';
}

/** A document that describes code of the report: up to date, or stale since a commit. */
export type ImpactDoc = { path: string; stale: false } | { path: string; stale: true; staleSince: string };

/** A file that co-changed with the anchor in the repository history. */
export interface ImpactHistory {
  /** Repository-relative path of the file. */
  file: string;
  /** Share of the anchor's changes that included this file, from 0 to 1. */
  coChangeRate: number;
  /** The pull requests that changed both. */
  prs: number[];
  /** Always `'git'`: a historical signal. */
  origin: 'git';
}

/** The risk of an answered report. */
export interface ImpactRisk {
  /** The level. */
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  /** Why, in the API's words. */
  rationale: string;
}

/** An answered impact report. */
export interface ImpactAnswered {
  /** Discriminant. */
  status: 'answered';
  /** Components that depend on the anchor directly. */
  direct: ImpactEntry[];
  /** Components reached through more hops. */
  indirect: ImpactEntry[];
  /** Tests that cover the change. */
  tests: ImpactTest[];
  /** Documents that describe the code. */
  docs: ImpactDoc[];
  /** Files that co-changed with the anchor. */
  history: ImpactHistory[];
  /** The risk. */
  risk: ImpactRisk;
}

/** An honest `unknown`: the change anchors nothing in the graph. */
export interface ImpactUnknown {
  /** Discriminant. */
  status: 'unknown';
  /** Why. */
  reason: 'no-anchor';
}

/** The `200` body of `POST /api/projects/{projectId}/impact`: an `unknown` or an answered report. */
export type ImpactResponse = ImpactUnknown | ImpactAnswered;

/** The single error format of the API (`api-foundation`, "Single error format"). */
export interface ApiErrorBody {
  /** The error. */
  error: {
    /** A stable code, such as `PROJECT_NOT_FOUND`. */
    code: string;
    /** The fixed message of that code. */
    message: string;
    /** Extra data of the code; `{}` when there is nothing to add. */
    details: Record<string, unknown>;
  };
}

/** The API answered with its single error format: a status of `400` or more and an {@link ApiErrorBody}. */
export class ApiError extends Error {
  /** The response status. */
  readonly status: number;
  /** The error code of the body. */
  readonly code: string;
  /** The details of the body, unchanged. */
  readonly details: Record<string, unknown>;

  /**
   * @param status - The response status.
   * @param body - The error of the response body.
   */
  constructor(status: number, body: ApiErrorBody['error']) {
    super(body.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

/**
 * The API did not answer as the API: the request failed, the body is not the API's, or the health check
 * ran out of time. The original failure is kept as `cause`.
 */
export class ApiUnavailableError extends Error {
  /** The original failure. Declared here: the web compiles with `lib: ES2020`, which has no `ErrorOptions`. */
  readonly cause: unknown = undefined;
  /** The response status, when a response arrived. */
  readonly status: number | undefined = undefined;

  /**
   * @param cause - The original failure.
   * @param status - The response status, when a response arrived.
   */
  constructor(cause: unknown, status?: number) {
    super('the API is unavailable');
    this.name = 'ApiUnavailableError';
    this.cause = cause;
    this.status = status;
  }
}

/** Whether a value is a JSON object: not `null`, not an array. */
function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Whether a body is in the API's single error format (design D9). */
function isErrorBody(body: unknown): body is ApiErrorBody {
  if (!isJsonObject(body) || !isJsonObject(body.error)) {
    return false;
  }
  const { code, message, details } = body.error;
  return typeof code === 'string' && typeof message === 'string' && isJsonObject(details);
}

/** The health check's time limit when the caller passes none, in milliseconds. */
export const HEALTH_TIMEOUT_MS = 5_000;

/**
 * The largest time limit a timer honours, in milliseconds (2^31 - 1). Browsers and Node fire a longer
 * `setTimeout` at once, so a larger limit would make the health check time out immediately.
 */
export const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * A request signal that aborts when a time limit expires or when the caller's signal aborts (design D20:
 * `AbortController` + `setTimeout`, which Vitest's fake timers drive, unlike `AbortSignal.timeout`).
 */
class Deadline {
  private readonly controller = new AbortController();
  private readonly timer: ReturnType<typeof setTimeout>;
  private readonly onCallerAbort: () => void;
  private timedOut = false;

  /**
   * @param timeoutMs - The time limit, in milliseconds.
   * @param callerSignal - The caller's signal, if any.
   */
  constructor(
    timeoutMs: number,
    private readonly callerSignal: AbortSignal | undefined,
  ) {
    this.timer = setTimeout(() => {
      this.timedOut = true;
      this.controller.abort(new DOMException('the health check timed out', 'TimeoutError'));
    }, timeoutMs);
    this.onCallerAbort = () => this.controller.abort(callerSignal?.reason);
    callerSignal?.addEventListener('abort', this.onCallerAbort);
  }

  /** The signal to send the request with. */
  get signal(): AbortSignal {
    return this.controller.signal;
  }

  /** Whether the time limit expired. */
  get expired(): boolean {
    return this.timedOut;
  }

  /** Stops the timer and the caller listener. */
  clear(): void {
    clearTimeout(this.timer);
    this.callerSignal?.removeEventListener('abort', this.onCallerAbort);
  }
}

/** How one request is sent. */
interface SendOptions {
  /** The caller's signal: aborting it cancels the request and rejects with its reason. */
  signal?: AbortSignal;
  /** Gives up after this many milliseconds; absent, no time limit. */
  timeoutMs?: number;
}

/**
 * Sends one request to the API and returns its `2xx` JSON body when `isExpected` accepts it.
 *
 * A failure of the request or of the body read is classified by checking the caller's signal first
 * (aborted: its reason is rethrown), then the time limit, then the rules of design D9 (design D20).
 *
 * @throws The reason of the caller's signal when the caller aborted, before or during the call.
 * @throws ApiError when the API answered in its error format.
 * @throws ApiUnavailableError for anything else: the request failed, the body is not JSON, it is not the
 * body the API answers, or the time limit expired.
 */
async function send(
  path: string,
  init: RequestInit,
  isExpected: (body: Record<string, unknown>) => boolean,
  { signal, timeoutMs }: SendOptions,
): Promise<unknown> {
  // `addEventListener('abort')` never fires on a signal that is already aborted.
  if (signal?.aborted) {
    throw signal.reason;
  }
  const deadline = timeoutMs === undefined ? undefined : new Deadline(timeoutMs, signal);
  let status: number | undefined;
  let body: unknown;
  try {
    const response = await fetch(path, { ...init, signal: deadline?.signal ?? signal });
    status = response.status;
    body = JSON.parse(await response.text());
  } catch (failure) {
    if (signal?.aborted) {
      throw signal.reason;
    }
    throw new ApiUnavailableError(deadline?.expired ? deadline.signal.reason : failure, status);
  } finally {
    deadline?.clear();
  }
  if (status >= 200 && status < 300 && isJsonObject(body) && isExpected(body)) {
    return body;
  }
  if (status >= 400 && isErrorBody(body)) {
    throw new ApiError(status, body.error);
  }
  throw new ApiUnavailableError(new Error(`unexpected response ${status}`), status);
}

/** Options of {@link getHealth}. */
export interface HealthOptions {
  /** Aborting it cancels the request; the call then rejects with the signal's reason. */
  signal?: AbortSignal;
  /**
   * Gives up after this many milliseconds: a positive number up to {@link MAX_TIMEOUT_MS},
   * {@link HEALTH_TIMEOUT_MS} by default.
   */
  timeoutMs?: number;
}

/**
 * Checks that the API is up: `GET /health`.
 *
 * @param options - The caller's signal and the time limit.
 * @returns The body `{ status: 'ok' }`.
 * @throws The reason of the caller's signal when the caller aborted.
 * @throws RangeError when `timeoutMs` is not a positive number up to {@link MAX_TIMEOUT_MS}; no request is
 * sent.
 * @throws ApiError when the API answered in its error format.
 * @throws ApiUnavailableError when the API is not answering as the API, or the time limit expired (its
 * `cause` is then a `DOMException` named `TimeoutError`).
 */
export async function getHealth({
  signal,
  timeoutMs = HEALTH_TIMEOUT_MS,
}: HealthOptions = {}): Promise<HealthResponse> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0 || timeoutMs > MAX_TIMEOUT_MS) {
    throw new RangeError(
      `the health check time limit must be a positive number up to ${MAX_TIMEOUT_MS} ms, got ${timeoutMs}`,
    );
  }
  return (await send('/health', { method: 'GET' }, (body) => body.status === 'ok', { signal, timeoutMs })) as HealthResponse;
}

/** Options of {@link getProject}. */
export interface ProjectOptions {
  /** Aborting it cancels the request; the call then rejects with the signal's reason. */
  signal?: AbortSignal;
}

/**
 * Looks a project up: `GET /api/projects/{projectId}` (final-delivery review). The web asks it only for a
 * project outside the sample-project constant.
 *
 * @param projectId - The project id, percent-encoded as one path segment.
 * @param options - The caller's signal.
 * @returns The project's name, language, framework and edge count.
 * @throws The reason of the caller's signal when the caller aborted.
 * @throws ApiError when the API answered in its error format (`404 PROJECT_NOT_FOUND` for an unknown one).
 * @throws ApiUnavailableError when the API is not answering as the API.
 */
export async function getProject(projectId: string, { signal }: ProjectOptions = {}): Promise<ProjectResponse> {
  return (await send(
    `/api/projects/${encodeURIComponent(projectId)}`,
    { method: 'GET' },
    (body) => typeof body.name === 'string',
    { signal },
  )) as ProjectResponse;
}

/** Options of {@link ask}. */
export interface AskOptions {
  /** Aborting it cancels the request; the call then rejects with the signal's reason. */
  signal?: AbortSignal;
}

/**
 * Asks a question about a project: `POST /api/projects/{projectId}/ask`. It has no time limit of its own:
 * with a local model an answer takes tens of seconds.
 *
 * @param projectId - The project id, percent-encoded as one path segment.
 * @param body - The question and its optional settings.
 * @param options - The caller's signal.
 * @returns The response body unchanged: an answered question or an `UNKNOWN`.
 * @throws The reason of the caller's signal when the caller aborted.
 * @throws ApiError when the API answered in its error format.
 * @throws ApiUnavailableError when the API is not answering as the API.
 */
export async function ask(projectId: string, body: AskRequest, { signal }: AskOptions = {}): Promise<AskResponse> {
  const init: RequestInit = {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
  return (await send(`/api/projects/${encodeURIComponent(projectId)}/ask`, init, () => true, { signal })) as AskResponse;
}

/** Options of {@link impact}. */
export interface ImpactOptions {
  /** Aborting it cancels the request; the call then rejects with the signal's reason. */
  signal?: AbortSignal;
}

/**
 * Asks for the impact of a change: `POST /api/projects/{projectId}/impact`. It has no time limit of its
 * own, as {@link ask}; it shares its private `send` (DIS-14 design D1).
 *
 * @param projectId - The project id, percent-encoded as one path segment.
 * @param body - The change and its optional hop limit.
 * @param options - The caller's signal.
 * @returns The response body unchanged: an answered report or an `unknown`.
 * @throws The reason of the caller's signal when the caller aborted.
 * @throws ApiError when the API answered in its error format.
 * @throws ApiUnavailableError when the API is not answering as the API.
 */
export async function impact(
  projectId: string,
  body: ImpactRequest,
  { signal }: ImpactOptions = {},
): Promise<ImpactResponse> {
  const init: RequestInit = {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
  return (await send(`/api/projects/${encodeURIComponent(projectId)}/impact`, init, () => true, {
    signal,
  })) as ImpactResponse;
}
