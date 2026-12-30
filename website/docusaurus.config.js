// Copyright (c) Meta Platforms, Inc. and affiliates.
// SPDX-License-Identifier: CC-BY-NC-4.0

module.exports = {
  title: 'SixthView Benchmark',
  tagline: 'Hidden-view reconstruction and 3D assembly reasoning',
  favicon: 'icons/cube.svg',
  url: 'https://facebookresearch.github.io',
  baseUrl: '/sixthview_benchmark/',
  organizationName: 'facebookresearch',
  projectName: 'sixthview_benchmark',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  themes: ['@docusaurus/theme-classic'],
  plugins: [
    ['@docusaurus/plugin-content-docs', {routeBasePath: '/', sidebarPath: false}],
    '@docusaurus/plugin-sitemap',
  ],
  themeConfig: {
    image: 'figures/assembly.png',
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'SixthView',
      logo: {alt: '', src: 'icons/cube.svg'},
      items: [
        {to: '/#example', label: 'Puzzle', position: 'right'},
        {to: '/#results', label: 'Results', position: 'right'},
        {to: '/#download', label: 'Data', position: 'right'},
        {to: '/#citation', label: 'Citation', position: 'right'},
        {
          href: 'https://github.com/facebookresearch/sixthview_benchmark',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      copyright: 'Copyright © Meta Platforms, Inc. and affiliates. CC BY-NC 4.0.',
    },
  },
};
