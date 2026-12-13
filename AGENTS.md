# Working on Wide Sidebar

Wide Sidebar gives deeply nested threads more room in BB's thread list. Keep changes focused on client-side layout. Thread titles, hierarchy, and server data are outside the plugin's scope.

## Implementation

- `app.ts` owns the divider, injected styles, pointer handling, and saved width. `server.ts` is the empty entry point BB requires.
- Let the divider reach either edge of the available window and remain draggable back from both edges. A narrower viewport temporarily limits the displayed width. Preserve the user's preferred width so it can be restored when the window grows again.
- BB sets a width on the inner wrapper at `[data-sidebar="collapsible-body"] > div`. Keep that wrapper sized to its grid column so thread rows grow with the panel and the navigation icons stay aligned.
- Store the preference in browser `localStorage` under `bb-plugin-wide-sidebar.preferred-width`. Preserve the migration from `bb-plugin-sidebar-width.preferred-width`. Dragging should also work when storage is unavailable.

## Commits and releases

Use Conventional Commits for every commit. Write a subject such as `fix: keep nested rows aligned` or `docs: explain width persistence`. Mark breaking changes with `!` after the type or scope, or with a `BREAKING CHANGE:` footer.

Use Semantic Versioning (SemVer) for releases. Keep the version in `package.json` and the root package in `package-lock.json` in sync. Tag the release commit as `vMAJOR.MINOR.PATCH`, matching the package version.

## Verification

Run `npm ci` on a fresh checkout. After changing plugin code, run `npm run typecheck` and `npm run build`. To try the build in BB, run `bb plugin install .` for a first install or `bb plugin reload wide-sidebar` for a local installation from this checkout.

For layout changes, check the following in BB with a deeply nested thread tree:

1. Drag the divider to both edges and back. Watch a child thread row and the footer as well as the outer panel. Widening should reveal more of the title while the navigation icons stay in place.
2. Narrow the window and widen it again. Collapse and reopen the sidebar, then reload BB. Check that the preferred width returns each time.
3. Disable the plugin and check that BB's native divider works again. Re-enable it and check that the saved width returns.

## Marketplace materials

Keep user-facing copy in English. Use fictional projects and thread titles for screenshots. Show the same nested tree at the default and expanded widths side by side in one 1200-pixel-wide image.

For the first Marketplace release, push the release commit and tag before adding the GitHub topic `bb-plugin`. Add the topic as the final step before checking the public listing. Once listed, verify installation from Marketplace on the same BB instance used to develop this plugin.
