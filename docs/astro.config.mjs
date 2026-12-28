import { readFileSync } from 'node:fs';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { baseLinks } from './src/base-links.mjs';
import { dark, light } from './src/code-themes.mjs';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

// The site has a domain of its own. In a folder, such as fishyrene.github.io/normie, `base` would be `/normie`.
const site = 'https://normie.bloodpkgs.org';
const base = '';

export default defineConfig({
	site,
	base,
	markdown: { processor: satteri({ mdastPlugins: [baseLinks(base)] }) },
	integrations: [
		starlight({
			title: 'normie',
			description: 'A simple, normal, easy-to-deploy ORM for Blood.',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/fishyrene/normie' }],
			editLink: { baseUrl: 'https://github.com/fishyrene/normie/edit/main/docs/' },
			customCss: [
				'@fontsource-variable/red-hat-display/wght.css',
				'@fontsource-variable/red-hat-text/wght.css',
				'@fontsource-variable/red-hat-mono/wght.css',
				'./src/styles/docs.css',
			],
			components: { SiteTitle: './src/components/SiteTitle.astro' },
			expressiveCode: {
				themes: [dark, light],
				// Only files have a title. Commands and what they print are plain blocks.
				defaultProps: {
					overridesByLang: { 'sh,sql': { frame: 'none' }, text: { frame: 'none', wrap: true } },
				},
				shiki: {
					// From Blood's own repository: editors/textmate.
					langs: [{ ...read('./src/grammars/blood.tmLanguage.json'), name: 'blood' }],
				},
				styleOverrides: {
					borderRadius: '0',
					borderWidth: '0',
					codeFontFamily: 'var(--sl-font-mono)',
					uiFontFamily: 'var(--sl-font)',
					frames: { shadowColor: 'transparent' },
				},
			},
			sidebar: [
				{
					label: 'Get started',
					items: [
						'introduction',
						'quickstart/sqlite',
						'quickstart/postgresql',
						'quickstart/add-to-a-package',
						'quickstart/existing-database',
					],
				},
				{
					label: 'Schema',
					items: ['schema/models', 'schema/relations', 'schema/keys-and-indexes', 'schema/types'],
				},
				{
					label: 'Migrations',
					items: ['migrations/overview', 'migrations/change-models', 'migrations/write-sql', 'migrations/deploy'],
				},
				{
					label: 'Reading and writing',
					items: [
						'queries/read',
						'queries/shapes',
						'queries/filter',
						'queries/create',
						'queries/update-and-delete',
						'queries/transactions',
						'queries/raw-sql',
					],
				},
				{
					label: 'Guides',
					items: ['guides/testing', 'guides/recipes', 'guides/coming-from-prisma'],
				},
				{
					label: 'Reference',
					items: [
						'reference/command',
						'reference/attributes',
						'reference/functions',
						'reference/errors',
						'reference/databases',
						'reference/limits',
					],
				},
			],
		}),
	],
});
