import { definePluginApp } from "@get-bb/plugin-sdk/app";

const storageKey = "bb-plugin-wide-sidebar.preferred-width";
const preferredWidth = "--bb-plugin-wide-sidebar-preferred-width";
const nativeHandle = '[data-testid="app-sidebar-resize-handle"]';
const leftSidebar = '[data-side="left"][data-state="expanded"]';
const expanded = `${leftSidebar}:has(${nativeHandle})`;
const enabled = "bb-plugin-wide-sidebar-active";
const resizing = "bb-plugin-wide-sidebar-dragging";
const sidebar = `html.${enabled} ${expanded}`;

const gripId = "bb-plugin-wide-sidebar-grip";

const css = `
  ${sidebar} {
    --split-left: var(--bb-window-frame-leading-lip, 0px);
    --split-right: var(--bb-window-frame-lip, 0px);
    --split-width: min(var(${preferredWidth}), calc(100vw - var(--split-left) - var(--split-right)));
  }
  ${sidebar} > :is([data-sidebar="panel"], [data-sidebar="gap"]) {
    --sidebar-width: var(--split-width) !important;
    transition-duration: 0s !important;
  }
  ${sidebar} > [data-sidebar="panel"] {
    border-right-width: min(1px, var(--split-width));
    overflow: clip;
    z-index: 41;
    anchor-name: --bb-plugin-wide-sidebar-panel;
  }
  /* BB pins these wrappers to its saved width. The grid already subtracts
     the navigation rail and owns the available width of each column. */
  ${sidebar} [data-sidebar="collapsible-body"] > div {
    width: 100% !important;
  }
  /* The native hit area sits inside the list. At zero width it gets clipped,
     and near the opposite edge the secondary panel can cover it. */
  #${gripId} { display: none; }
  html.${enabled} body:has(${leftSidebar} ${nativeHandle}) > #${gripId} {
    display: block;
    position-anchor: --bb-plugin-wide-sidebar-panel;
    position: fixed;
    top: anchor(top);
    bottom: anchor(bottom);
    left: clamp(0px, calc(anchor(right) - 6px), calc(100vw - 12px));
    width: 12px;
    z-index: 45;
    cursor: col-resize;
    -webkit-app-region: no-drag;
  }
  html.${resizing}, html.${resizing} * {
    cursor: col-resize !important;
    user-select: none !important;
  }
`;

function parseWidth(value: string | null): number | null {
  if (!value?.trim()) return null;
  const width = Number(value);
  return Number.isFinite(width) && width >= 0 ? width : null;
}

export default definePluginApp(app => {
  app.contentScripts.register({
    id: "resize-sidebar",
    mount({ signal }) {
      const root = document.documentElement;
      const style = document.createElement("style");
      style.textContent = css;
      document.head.append(style);
      const grip = document.createElement("div");
      grip.id = gripId;
      document.body.append(grip);
      const options = { capture: true, signal };
      let drag: { id: number; owner: Element; offset: number; left: number; right: number } | null = null;
      let width: number | null = null;

      function show(value: number | null) {
        width = value;
        root.classList.toggle(enabled, value !== null);
        if (value === null) root.style.removeProperty(preferredWidth);
        else root.style.setProperty(preferredWidth, value + "px");
        window.dispatchEvent(new Event("bb:browser-view-bounds-sync"));
      }

      try {
        const current = parseWidth(localStorage.getItem(storageKey));
        const legacyKey = "bb-plugin-sidebar-width.preferred-width";
        const saved = current ?? parseWidth(localStorage.getItem(legacyKey));
        show(saved);
        if (current === null && saved !== null) {
          localStorage.setItem(storageKey, String(saved));
          localStorage.removeItem(legacyKey);
        }
      } catch {
        // Dragging still works when browser storage is unavailable.
      }

      function finish() {
        if (!drag) return;
        const { owner, id } = drag;
        drag = null;
        if (owner.hasPointerCapture(id)) owner.releasePointerCapture(id);
        root.classList.remove(resizing);
        if (width !== null) {
          try {
            localStorage.setItem(storageKey, String(width));
          } catch {
            // Keep the choice for the lifetime of this window.
          }
        }
      }

      window.addEventListener("pointerdown", event => {
        if (drag || !event.isPrimary || event.button !== 0 || event.pointerType !== "mouse") return;
        if (!(event.target instanceof Element)) return;
        const owner = event.target === grip
          ? document.querySelector(expanded)
          : event.target.closest(nativeHandle)?.closest(expanded);
        if (!owner) return;
        const panel = owner.querySelector(':scope > [data-sidebar="panel"]');
        if (!panel) return;
        const rect = panel.getBoundingClientRect();
        const wrapper = owner.parentElement;
        const right = wrapper ? parseFloat(getComputedStyle(wrapper).paddingRight) : 0;
        event.preventDefault(); // Suppress BB's compatibility mousedown and its clamped drag.
        owner.setPointerCapture(event.pointerId);
        drag = { id: event.pointerId, owner, offset: rect.right - event.clientX, left: rect.left, right };
        root.classList.add(resizing);
      }, options);

      window.addEventListener("pointermove", event => {
        if (!drag || event.pointerId !== drag.id) return;
        const max = Math.max(0, root.clientWidth - drag.left - drag.right);
        const x = event.clientX - drag.left;
        const next = x <= 0 ? 0 : x >= max - 1 ? max : Math.max(0, Math.min(max, x + drag.offset));
        show(next);
      }, options);

      function endPointer(event: PointerEvent) {
        if (event.pointerId === drag?.id) finish();
      }
      window.addEventListener("pointerup", endPointer, options);
      window.addEventListener("pointercancel", endPointer, options);
      window.addEventListener("lostpointercapture", endPointer, options);
      window.addEventListener("blur", finish, options);
      window.addEventListener("pagehide", finish, options);
      window.addEventListener("keydown", event => {
        if (event.key === "Escape") finish();
      }, options);

      return () => {
        finish();
        grip.remove();
        style.remove();
        show(null);
      };
    },
  });
});
