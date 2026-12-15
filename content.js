// Tags headers that content.css cannot name, because their class names are
// build-generated. A header is recognised by how GitHub draws it: the muted
// background token, on a bar that either has rounded top corners and square
// bottom corners (a card header) or is pinned while scrolling.
(() => {
  const ATTR = "data-colorful-github";
  const ANIMATION = "colorful-github-gradient";
  const SKIPPED_SUBTREES = "svg, pre, code, table, textarea";
  const PINNED_ANCESTOR_DEPTH = 3;
  const BATCH_SIZE = 200;

  const px = (value) => parseFloat(value) || 0;

  function resolveMutedColor() {
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--bgColor-muted)";
    document.documentElement.appendChild(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    // Transparent means the token is gone; matching on it would tag everything.
    return color === "rgba(0, 0, 0, 0)" ? null : color;
  }

  function isHeaderShaped(style) {
    return (
      px(style.borderTopLeftRadius) > 0 &&
      px(style.borderTopRightRadius) > 0 &&
      px(style.borderBottomLeftRadius) === 0 &&
      px(style.borderBottomRightRadius) === 0
    );
  }

  function isPinned(el) {
    let ancestor = el;
    for (let depth = 0; ancestor && depth <= PINNED_ANCESTOR_DEPTH; depth++) {
      const position = getComputedStyle(ancestor).position;
      if (position === "sticky" || position === "fixed") return true;
      ancestor = ancestor.parentElement;
    }
    return false;
  }

  function isInsideBorderedCard(el, style) {
    const parent = el.parentElement;
    if (!parent || px(style.borderTopWidth) > 0) return false;
    const parentStyle = getComputedStyle(parent);
    return (
      px(parentStyle.borderTopWidth) > 0 &&
      px(parentStyle.borderTopLeftRadius) > 0 &&
      px(style.borderTopLeftRadius) >= px(parentStyle.borderTopLeftRadius)
    );
  }

  function tag(el, mutedColor) {
    if (el.hasAttribute(ATTR)) return;
    const style = getComputedStyle(el);
    if (style.backgroundColor !== mutedColor) return;
    const headerShaped = isHeaderShaped(style);
    if (!headerShaped && !isPinned(el)) return;
    const inset = headerShaped && isInsideBorderedCard(el, style);
    el.setAttribute(ATTR, inset ? "inset" : "");
  }

  function* elementsUnder(root, deep) {
    if (root.closest(SKIPPED_SUBTREES)) return;
    yield root;
    if (!deep) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
      acceptNode: (el) =>
        el.matches(SKIPPED_SUBTREES)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    while (walker.nextNode()) yield walker.currentNode;
  }

  // Element -> whether its descendants need checking too.
  const pending = new Map();
  let scan = null;
  let scheduled = false;

  function* pendingElements() {
    while (pending.size > 0) {
      const [root, deep] = pending.entries().next().value;
      pending.delete(root);
      yield* elementsUnder(root, deep);
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestIdleCallback(scanPending, { timeout: 500 });
  }

  // A long rendered file has tens of thousands of elements, so the scan stops
  // when the idle period runs out and resumes in the next one.
  function scanPending(deadline) {
    scheduled = false;
    const mutedColor = resolveMutedColor();
    if (!mutedColor) return pending.clear();

    scan ??= pendingElements();
    for (let checked = 1; ; checked++) {
      const { value: el, done } = scan.next();
      if (done) {
        scan = null;
        return;
      }
      tag(el, mutedColor);
      if (checked % BATCH_SIZE === 0 && deadline.timeRemaining() < 1) break;
    }
    schedule();
  }

  function enqueue(root, deep) {
    pending.set(root, deep || pending.get(root) === true);
    schedule();
  }

  // A class change can turn an existing element into a header, e.g. a bar
  // that is revealed on scroll.
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "attributes") enqueue(mutation.target, false);
      for (const node of mutation.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) enqueue(node, true);
      }
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributeFilter: ["class"],
  });

  // Each gradient starts panning when its element is first styled, so one that
  // appears later would be out of phase with its neighbours: a comment's caret
  // would not match its header. Start them all from the same instant instead.
  function synchronize(animations) {
    for (const animation of animations) {
      if (animation.animationName === ANIMATION) animation.startTime = 0;
    }
  }

  document.addEventListener("animationstart", (event) => {
    if (event.animationName !== ANIMATION) return;
    synchronize(event.target.getAnimations({ subtree: true }));
  });
  synchronize(document.getAnimations());

  enqueue(document.body, true);
})();
