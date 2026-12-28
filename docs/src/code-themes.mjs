/**
 * Code in the colours of the cover: black, red, and one ochre for text.
 * @param {string} name
 * @param {'light' | 'dark'} type
 * @param {{ bg: string, fg: string, quiet: string, red: string, text: string }} c
 */
function theme(name, type, c) {
	return {
		name,
		type,
		colors: {
			'editor.background': c.bg,
			'editor.foreground': c.fg,
			'editorGroupHeader.tabsBackground': c.bg,
			'tab.activeBackground': c.bg,
			'tab.activeForeground': c.quiet,
		},
		tokenColors: [
			{ settings: { foreground: c.fg, background: c.bg } },
			{ scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.quiet } },
			{
				scope: ['keyword', 'storage', 'constant.language', 'entity.name.tag', 'support.type.property-name.json'],
				settings: { foreground: c.red },
			},
			{
				scope: ['string', 'constant.numeric', 'constant.character', 'punctuation.definition.string'],
				settings: { foreground: c.text },
			},
			{
				// What a command gets isn't a text, and neither is code inside of one.
				scope: [
					'keyword.operator',
					'string.unquoted.argument.shell',
					'constant.other.option',
					'meta.embedded.line',
					'variable.interpolation',
				],
				settings: { foreground: c.fg },
			},
			{
				scope: [
					'punctuation.definition.annotation',
					'entity.name.attribute',
					'meta.annotation',
					'meta.annotation entity.name.type',
				],
				settings: { foreground: c.quiet },
			},
		],
	};
}

export const light = theme('normie-light', 'light', {
	bg: '#f6f4f4',
	fg: '#000000',
	quiet: '#6b6363',
	red: '#b32d2d',
	text: '#7d5200',
});

export const dark = theme('normie-dark', 'dark', {
	bg: '#1c1919',
	fg: '#ffffff',
	quiet: '#a39a9a',
	red: '#ff8a85',
	text: '#e8bd6d',
});
