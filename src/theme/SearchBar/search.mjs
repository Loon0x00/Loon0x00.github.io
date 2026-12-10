const MAX_RESULTS = 20;
const SNIPPET_LENGTH = 170;

export function getSearchTerms(query) {
  return [...new Set(query.toLowerCase().trim().split(/\s+/).filter(Boolean))];
}

export function createMatchPattern(terms) {
  const pattern = [...terms]
    .sort((first, second) => second.length - first.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  return new RegExp(pattern, 'giu');
}

export function prepareIndex(sections) {
  return sections.map((section) => ({
    ...section,
    searchTitle: section.title.toLowerCase(),
    searchPageTitle: section.pageTitle.toLowerCase(),
    searchText: section.text.toLowerCase(),
  }));
}

function scoreSection(section, terms, phrase) {
  const {searchTitle, searchPageTitle, searchText} = section;
  if (!terms.some((term) => searchTitle.includes(term) || searchText.includes(term))) return 0;

  let score = 0;
  for (const term of terms) {
    if (searchTitle === term) score += 24;
    else if (searchTitle.startsWith(term)) score += 16;
    else if (searchTitle.includes(term)) score += 12;
    else if (searchPageTitle.includes(term)) score += 4;
    else if (searchText.includes(term)) score += 2;
    else return 0;
  }
  if (terms.length > 1 && searchTitle.includes(phrase)) score += 16;
  if (section.title === section.pageTitle) score += 1;
  return score;
}

function getSnippet(text, pattern) {
  const firstMatch = text.search(pattern);
  const start = Math.max(0, firstMatch - 44);
  const end = Math.min(text.length, start + SNIPPET_LENGTH);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`;
}

export function searchSections(index, terms, pattern) {
  if (!terms.length) return [];
  const phrase = terms.join(' ');
  return index
    .map((section) => ({section, score: scoreSection(section, terms, phrase)}))
    .filter(({score}) => score > 0)
    .sort((first, second) => second.score - first.score)
    .slice(0, MAX_RESULTS)
    .map(({section}) => ({...section, snippet: getSnippet(section.text, pattern)}));
}
