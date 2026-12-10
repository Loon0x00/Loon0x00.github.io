import React, {useEffect, useId, useMemo, useRef, useState} from 'react';
import {useActiveDocContext} from '@docusaurus/plugin-content-docs/client';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {createMatchPattern, getSearchTerms, prepareIndex, searchSections} from './search.mjs';
import styles from './styles.module.css';

const labels = {
  'zh-Hans': {
    title: '搜索文档',
    placeholder: '输入关键词搜索文档',
    close: '关闭搜索',
    loading: '正在加载文档索引…',
    error: '无法加载文档索引，请关闭后重试。',
    empty: '没有找到匹配的文档。',
    count: (total) => `显示 ${total} 条搜索结果`,
  },
  en: {
    title: 'Search docs',
    placeholder: 'Search the documentation',
    close: 'Close search',
    loading: 'Loading the search index…',
    error: 'Could not load the search index. Close search and try again.',
    empty: 'No matching documentation found.',
    count: (total) => `${total} search ${total === 1 ? 'result' : 'results'} shown`,
  },
};

function Highlight({text, pattern}) {
  const parts = [];
  let offset = 0;
  for (const {0: word, index} of text.matchAll(pattern)) {
    parts.push(text.slice(offset, index), <mark key={index}>{word}</mark>);
    offset = index + word.length;
  }
  return <>{parts}{text.slice(offset)}</>;
}

function DocsSearch({locale}) {
  const copy = labels[locale] ?? labels.en;
  const indexUrl = useBaseUrl('/docs-search.json');
  const dialog = useRef(null);
  const input = useRef(null);
  const resultLinks = useRef([]);
  const requestPending = useRef(false);
  const listId = useId();
  const [isMac, setIsMac] = useState(false);
  const [index, setIndex] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [activeResult, setActiveResult] = useState(0);
  const terms = useMemo(() => getSearchTerms(query), [query]);
  const pattern = useMemo(() => createMatchPattern(terms), [terms]);
  const results = useMemo(() => searchSections(index ?? [], terms, pattern), [index, terms, pattern]);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [index, indexUrl]);

  function openSearch() {
    if (!dialog.current.open) dialog.current.showModal();
    input.current.focus();
    if (index || requestPending.current) return;

    requestPending.current = true;
    setLoadError(false);
    fetch(indexUrl, {cache: 'no-cache'})
      .then((response) => {
        if (!response.ok) throw new Error(`Search index returned HTTP ${response.status}`);
        return response.json();
      })
      .then((sections) => setIndex(prepareIndex(sections)))
      .catch(() => setLoadError(true))
      .finally(() => { requestPending.current = false; });
  }

  function handleSearchKey(event) {
    if (!results.length || event.nativeEvent.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      resultLinks.current[activeResult]?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = (activeResult + step + results.length) % results.length;
      setActiveResult(next);
      resultLinks.current[next]?.scrollIntoView({block: 'nearest', behavior: 'instant'});
    }
  }

  function resetSearch() {
    setQuery('');
    setActiveResult(0);
  }

  const status = loadError ? copy.error : !index ? copy.loading :
    !terms.length ? copy.placeholder : !results.length ? copy.empty : '';

  return (
    <>
      <button className={styles.trigger} type="button" onClick={openSearch} aria-haspopup="dialog" aria-label={copy.title}>
        <span className={styles.magnifier} aria-hidden="true" />
        <span className={styles.triggerLabel}>{copy.title}</span>
        <kbd aria-hidden="true">{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={copy.title}
        onClose={resetSearch}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}>
        <div className={styles.panel}>
          <div className={styles.searchField}>
            <span className={styles.magnifier} aria-hidden="true" />
            <input
              ref={input}
              type="text"
              role="combobox"
              inputMode="search"
              autoComplete="off"
              spellCheck={false}
              aria-label={copy.title}
              aria-expanded={results.length > 0}
              aria-controls={listId}
              aria-activedescendant={results.length ? `${listId}-${activeResult}` : undefined}
              placeholder={copy.placeholder}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveResult(0);
                if (resultLinks.current[0]) resultLinks.current[0].parentElement.scrollTop = 0;
              }}
              onKeyDown={handleSearchKey}
            />
            <button
              className={styles.close}
              type="button"
              onClick={() => dialog.current.close()}
              aria-label={copy.close}>
              Esc
            </button>
          </div>
          <div role="status" className={status ? styles.status : styles.srOnly}>
            {status || copy.count(results.length)}
          </div>
          <div id={listId} role="listbox" aria-label={copy.title} className={styles.results} hidden={!results.length}>
            {results.map((result, position) => (
              <Link
                key={result.url}
                id={`${listId}-${position}`}
                ref={(link) => { resultLinks.current[position] = link; }}
                to={result.url}
                autoAddBaseUrl={false}
                role="option"
                aria-selected={position === activeResult}
                tabIndex={-1}
                className={styles.result}
                onMouseMove={() => setActiveResult(position)}
                onClick={(event) => {
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) dialog.current.close();
                }}>
                <span className={styles.resultHeading}>
                  <strong><Highlight text={result.title} pattern={pattern} /></strong>
                  {result.title !== result.pageTitle && (
                    <span><Highlight text={result.pageTitle} pattern={pattern} /></span>
                  )}
                </span>
                {result.snippet && (
                  <span className={styles.snippet}><Highlight text={result.snippet} pattern={pattern} /></span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}

export default function SearchBar() {
  const {activeDoc} = useActiveDocContext();
  const {i18n} = useDocusaurusContext();
  return activeDoc ? <DocsSearch key={i18n.currentLocale} locale={i18n.currentLocale} /> : null;
}
