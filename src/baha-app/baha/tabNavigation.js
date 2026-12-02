import { flushSync } from "react-dom";

export function handleTabArrow(event) {
  if (
    (event.key !== "ArrowLeft" && event.key !== "ArrowRight") ||
    event.defaultPrevented ||
    event.nativeEvent.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;

  const bar = event.currentTarget;
  const tabs = Array.from(bar.children).filter(
    (item) =>
      item.matches("button:enabled, a[href]") &&
      item.getAttribute("aria-disabled") !== "true" &&
      item.getClientRects().length > 0,
  );
  const index = tabs.indexOf(event.target);
  if (index === -1 || tabs.length < 2) return;

  event.preventDefault();
  const step = event.key === "ArrowRight" ? 1 : -1;
  const next = tabs[(index + step + tabs.length) % tabs.length];
  next.focus();
  if (!next.href) {
    next.click();
    return;
  }

  // Planning links can replace the entire bar. Focus its new active link
  // before the next keypress, using the same navigation as a pointer click.
  flushSync(() => next.click());
  if (!next.isConnected) {
    const active = bar.ownerDocument.querySelector(
      '.b-tabs > a[aria-current="page"]',
    );
    if (active?.href === next.href) active.focus();
  }
}
