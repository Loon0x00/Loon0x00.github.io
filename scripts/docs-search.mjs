import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {load} from 'cheerio';

const blockTags = new Set([
  'blockquote', 'br', 'dd', 'div', 'dl', 'dt', 'li', 'ol', 'p', 'pre',
  'section', 'table', 'td', 'th', 'tr', 'ul',
]);

function cleanText(text) {
  return text.replaceAll('\u200b', '').replace(/\s+/g, ' ').trim();
}

function getSections(html, permalink, fallbackTitle) {
  const $ = load(html);
  const article = $('.theme-doc-markdown');
  if (!article.length) {
    throw new Error(`Missing rendered document content for ${permalink}`);
  }
  article.find('.hash-link, button, script, style, [hidden]').remove();

  const pageTitle = cleanText(article.find('h1').first().text()) || fallbackTitle;
  const sections = [];
  let section = {title: pageTitle, pageTitle, url: permalink};
  let text = [];

  function finishSection() {
    sections.push({...section, text: cleanText(text.join(''))});
    text = [];
  }

  function visit(node) {
    if (node.type === 'text') {
      text.push(node.data);
      return;
    }
    if (/^h[1-6]$/.test(node.name)) {
      const title = cleanText($(node).text());
      const id = $(node).attr('id');
      if (id && title) {
        finishSection();
        section = {title, pageTitle, url: `${permalink}#${encodeURIComponent(id)}`};
      }
      return;
    }
    const isBlock = blockTags.has(node.name);
    if (isBlock) text.push(' ');
    node.children?.forEach(visit);
    if (isBlock) text.push(' ');
  }

  article.contents().each((_, node) => visit(node));
  finishSection();
  return sections;
}

export default function docsSearch() {
  return {
    name: 'loon-docs-search',
    async postBuild({baseUrl, outDir, plugins, siteConfig}) {
      const docsPlugin = plugins.find(({name, options}) =>
        name === 'docusaurus-plugin-content-docs' && options.id === 'default');
      const docs = docsPlugin.content.loadedVersions.flatMap(({docs}) => docs);
      const sections = await Promise.all(docs.filter(({unlisted}) => !unlisted).map(async (doc) => {
        const path = decodeURI(doc.permalink.slice(baseUrl.length)).replace(/\/$/, '');
        const file = siteConfig.trailingSlash === false && path ? `${path}.html` : join(path, 'index.html');
        const html = await readFile(join(outDir, file), 'utf8');
        return getSections(html, doc.permalink, doc.title);
      }));
      await writeFile(join(outDir, 'docs-search.json'), JSON.stringify(sections.flat()));
    },
  };
}
