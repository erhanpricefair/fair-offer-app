// Client calls to our own serverless functions.
//
// Every function here resolves to { ok: true } or { ok: false, error: string }
// and never throws. Callers show success only on ok === true — the old mailto
// flow claimed success unconditionally, which is precisely the bug that made
// the previous lead count unreliable.

async function post(path, payload) {
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      // Non-JSON response (proxy error page, gateway timeout).
    }

    if (!res.ok) {
      return {
        ok: false,
        error: data.error || 'Something went wrong. Please try again.',
      };
    }

    return { ok: true, data };
  } catch (_) {
    return {
      ok: false,
      error: 'Could not reach the server. Please check your connection and try again.',
    };
  }
}

export const submitLead = (payload) => post('/api/lead', payload);
export const submitInterest = (payload) => post('/api/interest', payload);
export const submitFeedback = (payload) => post('/api/feedback', payload);
