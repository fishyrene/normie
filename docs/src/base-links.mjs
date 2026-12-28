/** Lets pages link to each other as `/schema/models/`, wherever the site is: this puts its `base` in front. */
export const baseLinks = (base) => ({
	name: 'base-links',
	link(node, ctx) {
		if (/^\/(?!\/)/.test(node.url)) ctx.setProperty(node, 'url', base + node.url);
	},
});
