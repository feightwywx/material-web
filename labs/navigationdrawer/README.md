# Navigation drawer (labs)

`md-navigation-drawer-modal` is a modal navigation drawer backed by a native
`<dialog>` element and `showModal()`.

```html
<md-navigation-drawer-modal opened pivot="end">
  <nav>...</nav>
</md-navigation-drawer-modal>
```

## Behavior

*   `opened`: opens the drawer with `showModal()` and closes it with the native
    `close()` method.
*   `pivot`: `end` (default) or `start` controls which edge the drawer is
    anchored to.
*   `navigation-drawer-changed`: `CustomEvent<{opened: boolean}>` dispatched
    after the open animation (225ms) or close animation (195ms) completes.
*   Escape and backdrop/scrim clicks close the drawer. The native `cancel`
    event is prevented so the exit transition can finish.
*   Focus returns to the element that was focused before opening when the
    drawer closes.
*   The scrim uses the native `dialog::backdrop` pseudo-element with an opacity
    transition. When `prefers-reduced-motion: reduce` is active, transitions
    and their delays are skipped.
