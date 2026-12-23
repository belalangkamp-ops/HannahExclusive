import type { CatalogImage } from '../types/studio';

export function normalizeGermanText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function filterCatalogImages(
  items: CatalogImage[],
  query: string,
  category?: string,
): CatalogImage[] {
  const normalizedCategory = category ? normalizeGermanText(category) : '';
  const tokens = normalizeGermanText(query)
    .split(/\s+/)
    .filter(Boolean);

  const scoped = normalizedCategory
    ? items.filter(
        (item) =>
          normalizeGermanText(item.category) === normalizedCategory ||
          item.tags.some((tag) => normalizeGermanText(tag) === normalizedCategory),
      )
    : items;

  if (tokens.length === 0) {
    return scoped;
  }

  const scored: Array<{ item: CatalogImage; score: number }> = [];

  for (const item of scoped) {
    const titleNorm = normalizeGermanText(item.title);
    const catNorm = normalizeGermanText(item.category);
    const tagsNorm = item.tags.map(normalizeGermanText);

    let score = 0;
    let matchedAll = true;

    for (const token of tokens) {
      let tokenScore = 0;
      if (titleNorm === token) tokenScore = 10;
      else if (titleNorm.includes(token)) tokenScore = 6;
      else if (catNorm.includes(token)) tokenScore = 5;
      else if (tagsNorm.some((tag) => tag === token)) tokenScore = 5;
      else if (tagsNorm.some((tag) => tag.includes(token))) tokenScore = 3;

      if (tokenScore === 0) {
        matchedAll = false;
        break;
      }
      score += tokenScore;
    }

    if (matchedAll) {
      scored.push({ item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'de'))
    .map((entry) => entry.item);
}
