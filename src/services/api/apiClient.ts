/* Browser-only API client. No proxy, no backend, no stored credentials.
   Responses are cached in-memory for the session only. */

const cache = new Map<string, unknown>();

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

export async function fetchJson<T>(
  url: string,
  signal?: AbortSignal,
  opts: { cache?: boolean } = {},
): Promise<T> {
  const key = url;
  if (opts.cache !== false && cache.has(key)) return cache.get(key) as T;

  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new ApiError(
      'Could not reach the data source from your browser (network or CORS restriction). Open the original source instead — see Sources & Methodology.',
    );
  }
  if (!res.ok) throw new ApiError(`Source returned HTTP ${res.status}.`, res.status);
  const text = await res.text();
  let parsed: T;
  try {
    parsed = JSON.parse(text) as T;
  } catch {
    throw new ApiError('Source returned a malformed (non-JSON) response.');
  }
  if (opts.cache !== false) cache.set(key, parsed);
  return parsed;
}

export function clearApiCache() {
  cache.clear();
}

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : '';
}
