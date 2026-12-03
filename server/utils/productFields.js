// Validates the product fields the admin can send when creating or editing a
// product. Returns { values } with database column names, or { error }.

const CATEGORIES = ['מזוזות', 'קמיעות', 'חותמים'];
const MAX_PRICE = 100000;
const MAX_STOCK = 100000;

function text(value, { max, required }) {
  if (value === null || value === undefined) return required ? { error: true } : { value: null };
  if (typeof value !== 'string') return { error: true };
  const trimmed = value.trim();
  if (!trimmed) return required ? { error: true } : { value: null };
  if (trimmed.length > max) return { error: true };
  return { value: trimmed };
}

const FIELDS = {
  title: (v) => text(v, { max: 255, required: true }),
  title_en: (v) => text(v, { max: 255, required: false }),
  description: (v) => text(v, { max: 2000, required: false }),
  description_en: (v) => text(v, { max: 2000, required: false }),
  category: (v) => (CATEGORIES.includes(v) ? { value: v } : { error: true }),
  price_usd: (v) => {
    const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > MAX_PRICE) return { error: true };
    return { value: Math.round(n * 100) / 100 };
  },
  stock: (v) => {
    const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
    if (!Number.isInteger(n) || n < 0 || n > MAX_STOCK) return { error: true };
    return { value: n };
  },
  allow_preorder: (v) => (typeof v === 'boolean' ? { value: v ? 1 : 0 } : { error: true }),
  is_active: (v) => (typeof v === 'boolean' ? { value: v ? 1 : 0 } : { error: true }),
};

const REQUIRED_ON_CREATE = ['title', 'category', 'price_usd'];

function parseProductFields(body, { create = false } = {}) {
  const input = body && typeof body === 'object' ? body : {};
  const values = {};
  const invalid = [];

  for (const [name, parse] of Object.entries(FIELDS)) {
    if (!Object.prototype.hasOwnProperty.call(input, name)) continue;
    const result = parse(input[name]);
    if (result.error) invalid.push(name);
    else values[name] = result.value;
  }

  if (create) {
    for (const name of REQUIRED_ON_CREATE) {
      if (!(name in values) && !invalid.includes(name)) invalid.push(name);
    }
  }

  if (invalid.length > 0) return { error: { message: 'Invalid product fields', fields: invalid } };

  // The catalog reads price_usd first; keep the legacy price column equal to it.
  if ('price_usd' in values) values.price = values.price_usd;
  return { values };
}

module.exports = { parseProductFields, CATEGORIES };
