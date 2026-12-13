# Wide Sidebar for BB

Drag the divider between the thread list and the open conversation to either edge of the window and back. The plugin saves your preferred width locally on this device. When you reopen the sidebar or widen the window again, the sidebar returns to your preferred width.

## Installation

Run `bb plugin install .` from the plugin directory. The plugin takes effect in the open BB window. Run `bb plugin disable wide-sidebar` to restore BB's default sidebar width and drag behavior. To enable the plugin again, run `bb plugin enable wide-sidebar`.

## Development

The plugin targets BB 0.52.0. Install dependencies with `npm ci`, check the types with `npm run typecheck`, and build with `npm run build`. After rebuilding an installed copy, run `bb plugin reload wide-sidebar`.
