import { NotAGitRepository } from '../knowledge/errors.js';
import type { SourceTreePort } from '../ports/SourceTreePort.js';
import { confinePath, ForbiddenPathError, IndexingDisabled } from './path-policy.js';

/** Options of {@link confineRepository}. */
export interface ConfineOptions {
  /**
   * `repoPath` may already be a real path (a stored project root), so it is also accepted lexically
   * inside the real path of the root. Without it a path lexically outside the root is rejected
   * before anything is resolved.
   */
  resolved?: boolean;
}

/**
 * Confines `repoPath` to `allowedRoot` lexically, then again on the real paths, since the lexical
 * check does not follow symbolic links. A root that does not exist means indexing is disabled. A
 * path whose real location is outside the root fails naming `requestedName`, so neither the target of
 * a link nor a resolved path is ever revealed.
 *
 * @param sourceTree Resolves real paths.
 * @param repoPath The path confined, absolute or relative to `allowedRoot`.
 * @param allowedRoot The allowed repositories root; missing or blank disables indexing.
 * @param requestedName The only name a `ForbiddenPathError` carries; defaults to `repoPath`.
 * @param options See {@link ConfineOptions}.
 * @returns The real path of the repository.
 * @throws IndexingDisabled When the root is missing, blank or does not exist.
 * @throws ForbiddenPathError When the path, lexically or really, is outside the root.
 */
export async function confineRepository(
  sourceTree: SourceTreePort,
  repoPath: string,
  allowedRoot: string | undefined,
  requestedName: string = repoPath,
  options: ConfineOptions = {},
): Promise<string> {
  const lexicalRoot = confinePath('', allowedRoot);
  const resolveRoot = (): Promise<string> =>
    sourceTree.realPath(lexicalRoot).catch((error: unknown) => {
      throw error instanceof NotAGitRepository ? new IndexingDisabled() : error;
    });
  let realRoot: string | undefined;
  let lexicalRepo: string;
  try {
    lexicalRepo = confinePath(repoPath, lexicalRoot);
  } catch (error) {
    if (!(error instanceof ForbiddenPathError)) throw error;
    if (options.resolved !== true) throw new ForbiddenPathError(requestedName);
    // A path already resolved (a stored root) lies inside the real root, not the lexical one, when
    // the allowed root is itself a symbolic link (macOS `/var` → `/private/var`). Only then is the
    // root resolved before rejecting; the check on the real paths below stays the authority.
    realRoot = await resolveRoot();
    lexicalRepo = confineWithin(repoPath, realRoot, lexicalRoot, requestedName);
  }
  realRoot ??= await resolveRoot();
  const realRepo = await sourceTree.realPath(lexicalRepo);
  try {
    confinePath(realRepo, realRoot);
  } catch (error) {
    throw error instanceof ForbiddenPathError ? new ForbiddenPathError(requestedName) : error;
  }
  return realRepo;
}

/** `repoPath` confined to `realRoot` when it differs from `lexicalRoot`; else a `ForbiddenPathError` naming `requestedName`. */
function confineWithin(repoPath: string, realRoot: string, lexicalRoot: string, requestedName: string): string {
  if (realRoot === lexicalRoot) throw new ForbiddenPathError(requestedName);
  try {
    return confinePath(repoPath, realRoot);
  } catch (error) {
    throw error instanceof ForbiddenPathError ? new ForbiddenPathError(requestedName) : error;
  }
}
