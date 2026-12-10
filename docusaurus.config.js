// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';
import {readFileSync} from 'node:fs';
import docsSearch from './scripts/docs-search.mjs';

const mitmLinkTarget = JSON.parse(
  readFileSync(new URL('./mitm-link.json', import.meta.url), 'utf8'),
).target;
if (!['guide', 'tool'].includes(mitmLinkTarget)) {
  throw new Error('mitm-link.json target must be "guide" or "tool".');
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Loon',
  tagline: '适用于 iOS 与 tvOS 的强大网络工具',
  favicon: 'img/favicon.png',

  // Set the production url of your site here
  url: 'https://loon0x00.github.io/',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',
  customFields: {mitmLinkTarget},

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'Loon0x00', // Usually your GitHub org/user name.
  projectName: 'Loon0x00.github.io', // Usually your repo name.

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans', 'en'],
    localeConfigs: {
      'zh-Hans': {
        label: '简体中文',
        htmlLang: 'zh-Hans',
      },
      en: {
        label: 'English',
        htmlLang: 'en',
      },
    },
  },

  plugins: [docsSearch, function siteAssets() {
    return {
      name: 'site-assets',
      configureWebpack(webpackConfig) {
        return {...(webpackConfig.mode === 'production' ? {devtool: false} : {}), module: {rules: [
          {test: /\.lcf$/, type: 'asset/source'},
          {test: /unrar\.wasm$/, type: 'asset/resource'},
          // The package imports './unrar'; resolve its JS factory before the same-name WASM.
          {test: /unrar\.singleton\.js$/, resolve: {extensions: ['.js']}},
        ]}};
      },
    };
  }],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
        },
        blog: {
          showReadingTime: true,
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
        },
        pages: {
          exclude: [
            '**/_*.{js,jsx,ts,tsx,md,mdx}',
            '**/_*/**',
            '**/*.test.{js,jsx,ts,tsx}',
            '**/__tests__/**',
            '**/plugin-encryptor.js',
          ],
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/loon.png',
      navbar: {
        title: 'Loon',
        logo: {
          alt: 'Loon Logo',
          src: 'img/loon.png',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'left',
            label: '文档',
          },
          {
            type: 'dropdown',
            label: '工具',
            position: 'left',
            items: [
              {
                to: '/certificate-tool',
                label: '证书工具',
              },
              {
                to: '/plugin-converter',
                label: '插件转换器',
              },
              {
                to: '/rewrite-builder',
                label: 'Rewrite 编辑器',
              },
              {
                to: '/rewrite-converter',
                label: 'Rewrite 转换器',
              },
              {
                to: '/script-builder',
                label: 'Script 编辑器',
              },
              {
                to: '/script-converter',
                label: 'Script 转换器',
              },
            ],
          },
          {to: '/blog', label: '教程', position: 'left'},
          {type: 'search', position: 'right'},
          {
            type: 'localeDropdown',
            position: 'right',
          },
          {
            href: 'https://github.com/Loon0x00/LoonManual',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: '文档',
            items: [
              {
                label: '使用手册',
                to: '/docs/intro',
              },
            ],
          },
          {
            title: '社区',
            items: [
              {
                label: 'Telegram',
                href: 'https://t.me/Loon0x00',
              },
              {
                label: 'Twitter',
                href: 'https://twitter.com/loon0x00',
              }
            ],
          },
          {
            title: '更多',
            items: [
              {
                label: '教程',
                to: '/blog',
              },
              {
                label: 'GitHub',
                href: 'https://github.com/Loon0x00/LoonManual',
              },
              {
                label: '隐私安全声明',
                to: '/privacy',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Loon Lab Limited. 由 Docusaurus 构建。`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ['ini'],
      },
    }),
};

export default config;
