/**
 * How Screen 2 writes the figures of its usage panel (ask-page, "How usage figures and notice details are
 * written"; DIS-66 design D2, D3, D4, D20, D25, D28): pure functions, no React. A point is the decimal
 * separator and no `Intl` is used, so the output is the same in every browser locale.
 *
 * @module
 */

import type { AskUsage } from '../services/api-client';
import { formatCount, groupDigits } from './project-display';

/**
 * Writes a confidence with exactly two decimals («0.71», «1.00»): it is ordinal (`docs/CONFIDENCE.md`).
 *
 * @param confidence - The confidence of the answer, from 0 to 1.
 * @returns The written confidence.
 */
export function formatConfidence(confidence: number): string {
  return confidence.toFixed(2);
}

/**
 * Writes the tokens of an answer, input plus output, as a count of «token» / «tokens» with its digits
 * grouped («4 812 tokens»): what was consumed and paid (design D2).
 *
 * @param inputTokens - The input tokens of the whole answer.
 * @param outputTokens - The output tokens of the whole answer.
 * @returns The written count.
 */
export function formatTokens(inputTokens: number, outputTokens: number): string {
  return formatCount(inputTokens + outputTokens, 'token', 'tokens');
}

/**
 * Writes the baseline line: the raw-context tokens as a count against the input tokens as a bare number
 * («41 200 tokens sin selección de contexto → 4 000 con CODEMIND»). It compares only the input, as the
 * API's savings do (design D2). A cache hit sends no token, and comparing the baseline with that 0 would
 * read as a saving of the context selection: its line says the answer came from the cache instead
 * (final-delivery review).
 *
 * @param baselineTokens - The tokens of the naive baseline.
 * @param inputTokens - The input tokens of the whole answer.
 * @param cacheHit - Whether the answer was served from the cache.
 * @returns The written line.
 */
export function baselineLine(baselineTokens: number, inputTokens: number, cacheHit = false): string {
  const baseline = `${formatCount(baselineTokens, 'token', 'tokens')} sin selección de contexto`;
  return cacheHit
    ? `${baseline}; esta consulta se sirvió desde la caché, sin llamar al modelo`
    : `${baseline} → ${groupDigits(inputTokens)} con CODEMIND`;
}

/**
 * Writes the project cache line (DIS-69 design S4): «Caché del proyecto: <hit rate> % de aciertos
 * (<hits> de <queries> consulta|consultas)», or «Caché del proyecto: sin consultas» when the project
 * has no queries (`hitRatePct` `null`). The API sends the rate with at most one decimal, so it is
 * written as it comes («40», «33.3»); both counts have their digits grouped, without a noun of their own.
 *
 * @param projectCache - The project's cache hit rate, as the API sent it.
 * @returns The written line.
 */
export function projectCacheLine(projectCache: AskUsage['projectCache']): string {
  const { queries, cacheHits, hitRatePct } = projectCache;
  if (hitRatePct === null) {
    return 'Caché del proyecto: sin consultas';
  }
  const noun = queries === 1 ? 'consulta' : 'consultas';
  return `Caché del proyecto: ${String(hitRatePct)} % de aciertos (${groupDigits(cacheHits)} de ${groupDigits(queries)} ${noun})`;
}

/** The three-decimal form of a positive cost too small to show, written «< $0.001» instead. */
const ROUNDED_ZERO_COST = '0.000';

/**
 * Writes a cost in US dollars (design D3): «$0» when it is 0, «< $0.001» when it is positive but rounds
 * to 0.000, otherwise «$» and the amount with exactly three decimals («$0.014»).
 *
 * @param costUsd - The cost of the answer in US dollars.
 * @returns The written cost.
 */
export function formatCost(costUsd: number): string {
  if (costUsd === 0) {
    return '$0';
  }
  const amount = costUsd.toFixed(3);
  return costUsd > 0 && amount === ROUNDED_ZERO_COST ? '< $0.001' : `$${amount}`;
}

/** Milliseconds in one second: from this latency up, it is written in seconds. */
const MS_PER_SECOND = 1_000;

/**
 * Writes a latency (design D3, D25): «<n> ms» under 1 000 ms, otherwise the seconds with exactly one
 * decimal and « s» («2.1 s»). A cache hit takes milliseconds, and «0.0 s» would hide it.
 *
 * @param latencyMs - The latency of the answer in milliseconds.
 * @returns The written latency.
 */
export function formatLatency(latencyMs: number): string {
  return latencyMs < MS_PER_SECOND ? `${latencyMs} ms` : `${(latencyMs / MS_PER_SECOND).toFixed(1)} s`;
}

/** The savings badge of the usage panel: its whole text and whether it is a saving. */
export interface SavingsBadge {
  /** «ahorro <savings> % vs bruto», or «sin ahorro vs bruto»; on a cache hit, followed by « en la respuesta original». */
  text: string;
  /** `true` for a saving (the success colours), `false` otherwise (the muted colours). */
  saving: boolean;
}

/**
 * Writes the savings badge (design D4, D25, D28): the savings rounded to one decimal with no trailing
 * «.0» («ahorro 88 % vs bruto»), or «sin ahorro vs bruto» when the rounded savings are 0 or less, so a
 * negative saving is never shown as a saving. The decision uses the rounded value, so no badge reads
 * «ahorro 0 %».
 *
 * On a cache hit the API sends the savings of the stored answer, so the badge says they are its own.
 *
 * @param savingsPct - The percentage saved against the baseline, as the API sent it.
 * @param cacheHit - Whether the answer was served from the cache.
 * @returns The badge's text and whether it is a saving.
 */
export function savingsBadge(savingsPct: number, cacheHit = false): SavingsBadge {
  const rounded = Math.round(savingsPct * 10) / 10;
  const suffix = cacheHit ? ' en la respuesta original' : '';
  return rounded > 0
    ? { text: `ahorro ${String(rounded)} % vs bruto${suffix}`, saving: true }
    : { text: `sin ahorro vs bruto${suffix}`, saving: false };
}
