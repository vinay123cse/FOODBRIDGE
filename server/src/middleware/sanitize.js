import xss from 'xss';

const opts = { whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style'] };

function clean(value, key = '') {
  if (typeof value === 'string') {
    // Never alter secrets; they are hashed, never rendered.
    return /password/i.test(key) ? value : xss(value, opts).trim();
  }
  if (Array.isArray(value)) return value.map((v) => clean(v, key));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      // NoSQL-injection guard: drop operator-like and dotted keys
      if (k.startsWith('$') || k.includes('.')) continue;
      out[k] = clean(v, k);
    }
    return out;
  }
  return value;
}

export function sanitize(req, _res, next) {
  if (req.body) req.body = clean(req.body);
  if (req.query) req.query = clean(req.query);
  if (req.params) req.params = clean(req.params);
  next();
}
