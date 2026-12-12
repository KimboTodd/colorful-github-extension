# colorful-github

A Chrome extension that adds a ✨ to GitHub's UI.

![screenshot](screenshot.png)

## Install

1. Clone this repo
2. Go to `chrome://extensions`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked** and select this folder
5. Visit any GitHub page while logged in

To pick up CSS changes, click the reload icon on the extension card in `chrome://extensions`.

## How it works

Two files are injected into every `https://github.com/*` page:

- `content.css` draws the animated gradient and the primary button colors.
- `content.js` finds the headers that `content.css` cannot name, and tags them with a `data-colorful-github` attribute so the same CSS applies.

### Finding elements without depending on GitHub's class names

GitHub is mid-migration from server-rendered [Primer CSS](https://primer.style/css) to [Primer React](https://primer.style/components). The React pages use build-generated class names such as `Box_3__eg9tXU`, which change between GitHub releases and carry no meaning to match on. So the extension relies on three things that are part of GitHub's design system instead, in this order of preference:

1. **Design tokens.** Primary buttons take their colors from `--button-primary-bgColor-*`. `content.css` overrides those tokens, so every primary button is recolored whatever its markup.
2. **Public names.** `content.css` lists only class names and attributes that GitHub writes by hand: Primer CSS classes (`.Box-header`, `.timeline-comment-header`, `.file-header`, `.btn-primary`), utility classes (`.bgColor-muted`), and `data-*` attributes (`[data-variant="primary"]`, `[data-testid="comment-header"]`).
3. **How a header is drawn.** Everything else is found by `content.js`. A header is an element whose background is the `--bgColor-muted` token and which either has rounded top corners with square bottom corners (a card header) or sits in a `position: sticky` bar. New pages that follow GitHub's design system are picked up without changes here.

`content.js` skips the contents of tables, code blocks and SVGs to stay cheap on large diffs, so a header inside a table needs a selector in `content.css`.

### Themes

Colors are written with `light-dark()`, which follows the theme chosen in GitHub's appearance settings rather than the operating system's.

### Notes for changing the CSS

- `!important` is required: GitHub's styles are specific enough to win otherwise.
- A header inside a bordered card needs a radius 1px smaller than the card's, or a sliver of the page shows at the corners. `content.js` marks those headers with `data-colorful-github="inset"`.
- The caret that points from a comment to its author's avatar is drawn outside the header, so it gets its own gradient showing the color at the header's left edge. `content.js` starts every gradient from the same instant so the two stay matched.
- The animation stops when the operating system asks for reduced motion.
