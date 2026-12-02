// The drawer delegates to its enabled buttons so pointer and keyboard actions
// share the same queue, decision, and undo behavior.
export function handleReviewShortcut(event) {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.nativeEvent.isComposing ||
    event.keyCode === 229 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey ||
    !/^[a-z]$/i.test(event.key)
  )
    return;

  const drawer = event.currentTarget;
  if (
    event.target.isContentEditable ||
    event.target.closest(
      'input, textarea, select, [role="textbox"], [role="combobox"], [role="searchbox"]',
    ) ||
    drawer.querySelector('.ws-pop, .menu, [role="menu"]') ||
    drawer.ownerDocument.querySelector('[aria-modal="true"]')
  )
    return;

  const button = drawer.querySelector(
    `.b-record-proposals button[aria-keyshortcuts="${event.key.toUpperCase()}"]:enabled`,
  );
  if (!button) return;
  event.preventDefault();
  event.stopPropagation();
  button.click();
}
