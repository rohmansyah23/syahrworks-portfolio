import { pinnedReposSnapshot } from "@/data/pinnedRepos";
import type { PinnedRepo } from "@/lib/types";

const GITHUB_USER = "rohmansyah23";
const PINNED_REPOS_COUNT = 6;
const GITHUB_API_URL = "https://api.github.com/graphql";
const FETCH_TIMEOUT_MS = 10_000;
const LOG_PREFIX = "[pinned-repos]";

const PINNED_QUERY = `
  query {
    user(login: "${GITHUB_USER}") {
      pinnedItems(first: ${PINNED_REPOS_COUNT}, types: [REPOSITORY]) {
        nodes {
          ... on Repository {
            databaseId
            name
            url
            description
            primaryLanguage {
              name
            }
            stargazerCount
            forkCount
            isFork
          }
        }
      }
    }
  }
`;

type PinnedNode = {
  databaseId: number | null;
  name: string;
  url: string;
  description: string | null;
  primaryLanguage: { name: string } | null;
  stargazerCount: number;
  forkCount: number;
  isFork: boolean;
};

/** `ok` = data live; sisanya = gagal dan snapshot statis dipakai. */
export type PinnedReposStatus =
  | "ok"
  | "no-token"
  | "unauthorized"
  | "api-error"
  | "empty";

export type PinnedReposResult = {
  repos: PinnedRepo[];
  status: PinnedReposStatus;
  /** true = repos berasal dari data/pinnedRepos.ts, bukan dari GitHub. */
  degraded: boolean;
  /** Detail teknis untuk log (status HTTP / pesan GraphQL / timeout). */
  reason?: string;
};

/**
 * Ambil repos yang dipin GitHub (server-only) via GraphQL pinnedItems.
 *
 * GraphQL WAJIB token. Setiap kegagalan (token kosong, ditolak, rate limit,
 * timeout, GraphQL errors, belum ada pin) di-log `[pinned-repos]` supaya
 * terlihat di Vercel Logs, lalu mengembalikan snapshot statis agar build tidak
 * crash dan section tidak pernah kosong.
 */
export async function getPinnedRepos(): Promise<PinnedReposResult> {
  const token = process.env.GITHUB_API_TOKEN?.trim();
  if (!token) {
    return snapshotResult("no-token", "GITHUB_API_TOKEN tidak diset");
  }

  try {
    const res = await fetch(GITHUB_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query: PINNED_QUERY }),
      // Catatan: fetch POST tidak di-cache Next; kesegaran data diatur oleh
      // `export const revalidate = 3600` di komponen PinnedRepos.
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!res.ok) {
      const reason = await readErrorReason(res);
      // 401 = token kadaluwarsa/dicabut. 403 = rate limit / forbidden.
      return snapshotResult(res.status === 401 ? "unauthorized" : "api-error", reason);
    }

    const json: unknown = await res.json();

    // GraphQL bisa membalas HTTP 200 dengan `errors` (mis. INSUFFICIENT_SCOPES).
    const graphqlError = readGraphQLErrors(json);
    if (graphqlError) {
      return snapshotResult("api-error", graphqlError);
    }

    const nodes = extractPinnedNodes(json);
    if (nodes.length === 0) {
      return snapshotResult("empty", "user.pinnedItems kosong");
    }

    return {
      repos: nodes.map((node, index) => ({
        id: node.databaseId ?? index,
        name: node.name,
        full_name: `${GITHUB_USER}/${node.name}`,
        description: node.description,
        html_url: node.url,
        language: node.primaryLanguage?.name ?? null,
        stargazers_count: node.stargazerCount,
        forks_count: node.forkCount,
        fork: node.isFork,
      })),
      status: "ok",
      degraded: false,
    };
  } catch (error) {
    return snapshotResult("api-error", describeError(error));
  }
}

function snapshotResult(
  status: Exclude<PinnedReposStatus, "ok">,
  reason: string
): PinnedReposResult {
  console.warn(`${LOG_PREFIX} ${reason} — memakai snapshot data/pinnedRepos.ts`);
  return { repos: pinnedReposSnapshot, status, degraded: true, reason };
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    // AbortSignal.timeout() melempar DOMException bernama TimeoutError.
    if (error.name === "TimeoutError") {
      return `timeout ${FETCH_TIMEOUT_MS / 1000}s`;
    }
    return `${error.name}: ${error.message}`;
  }
  return "unknown error";
}

async function readErrorReason(res: Response): Promise<string> {
  const base = `${res.status} ${res.statusText}`.trim();
  try {
    const body: unknown = await res.json();
    const message = readMessages(body);
    return message ? `${base}: ${message}` : base;
  } catch {
    return base;
  }
}

/** Ambil pesan dari body GraphQL (`message`) atau array `errors[]`. */
function readMessages(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null) return undefined;

  const { message, errors } = body as { message?: unknown; errors?: unknown };

  if (typeof message === "string" && message.trim()) return message.trim();

  if (Array.isArray(errors)) {
    const messages = errors
      .map((entry) => {
        if (typeof entry !== "object" || entry === null) return null;
        const entryMessage = (entry as { message?: unknown }).message;
        return typeof entryMessage === "string" && entryMessage.trim()
          ? entryMessage.trim()
          : null;
      })
      .filter((entry): entry is string => entry !== null);

    if (messages.length > 0) return messages.join("; ");
  }

  return undefined;
}

function readGraphQLErrors(json: unknown): string | undefined {
  if (typeof json !== "object" || json === null) return undefined;
  const { errors } = json as { errors?: unknown };
  return Array.isArray(errors) && errors.length > 0
    ? readMessages({ errors })
    : undefined;
}

function extractPinnedNodes(json: unknown): PinnedNode[] {
  if (typeof json !== "object" || json === null) return [];
  const { data } = json as { data?: { user?: { pinnedItems?: { nodes?: unknown } } } };
  const nodes = data?.user?.pinnedItems?.nodes;
  return Array.isArray(nodes) ? (nodes as PinnedNode[]) : [];
}
