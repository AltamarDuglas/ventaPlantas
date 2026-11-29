import 'server-only';

export function metaConfiguration() {
  const dataset = process.env.META_DATASET_ID?.trim() || process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  const version = process.env.META_GRAPH_API_VERSION?.trim() || 'v25.0';
  return /^\d+$/.test(dataset ?? '') && token && /^v\d+\.\d+$/.test(version) ? { dataset, token, version } : null;
}

export async function postMetaEvent(config, event, testCode) {
  const response = await fetch(`https://graph.facebook.com/${config.version}/${config.dataset}/events`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: [event], ...(testCode ? { test_event_code: testCode } : {}) }),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.events_received !== 1) {
    const code = Number.isInteger(result?.error?.code) ? ` (código ${result.error.code})` : '';
    throw new Error(`Meta HTTP ${response.status}${code}`);
  }
}
