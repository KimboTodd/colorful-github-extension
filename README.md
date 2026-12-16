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

`content.css` is injected into every `https://github.com/*` page. It draws the animated gradient and the primary button colors. There is no script.

### Choosing selectors

GitHub is mid-migration from server-rendered [Primer CSS](https://primer.style/css) to [Primer React](https://primer.style/components). The React pages use build-generated class names such as `Box_3__eg9tXU`, whose suffix changes between GitHub releases, so a selector that depends on one stops matching without warning. In order of preference, the stylesheet uses:

1. **Names GitHub writes by hand:** Primer CSS classes (`.Box-header`, `.timeline-comment-header`, `.file-header`, `.btn-primary`), utility classes (`.bgColor-muted`), and `data-*` attributes (`[data-variant="primary"]`, `[data-testid="comment-header"]`).
2. **The readable part of a generated name, an id suffix, or position,** where nothing better exists: `[class*="IssueBodyHeaderContainer"]`, `[id$="-list-view-metadata"]`, and the pinned bar on file and directory pages, found by its position under `.react-blob-view-header-sticky` and `.react-blob-sticky-header`. These are the ones most likely to need updating when a header goes grey.

### Themes

Colors are written with `light-dark()`, which follows the theme chosen in GitHub's appearance settings rather than the operating system's.

### Notes for changing the CSS

- `!important` is required: GitHub's styles are specific enough to win otherwise.
- The gradient is set with `background-image`, not `background`: the shorthand's `!important` position would stop the animation from moving it.
- A header inside a bordered card needs a radius 1px smaller than the card's, or a sliver of the page shows at the corners.
- The caret that points from a comment to its author's avatar is drawn outside the header, so it gets its own gradient showing the color at the header's left edge.
- The animation stops when the operating system asks for reduced motion.
