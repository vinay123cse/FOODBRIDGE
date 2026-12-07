export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function paginate(query, { page, limit }) {
  const model = query.model;
  const filter = query.getFilter();
  const [items, total] = await Promise.all([
    query.skip((page - 1) * limit).limit(limit).exec(),
    model.countDocuments(filter),
  ]);
  return { items, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
}
