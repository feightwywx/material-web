# Top app bar (labs)

`md-top-app-bar` is a generic top app bar with navigation, title, and action
slots.

```html
<md-top-app-bar scrolled>
  <md-icon-button slot="navigation" aria-label="Menu">
    <md-icon>menu</md-icon>
  </md-icon-button>
  <span slot="title">Page title</span>
  <md-icon-button slot="actions" aria-label="More">
    <md-icon>more_vert</md-icon>
  </md-icon-button>
</md-top-app-bar>
```

## API

*   `navigation` slot: leading navigation controls.
*   `title` slot: page title content.
*   `actions` slot: trailing actions.
*   `scrolled`: reflected boolean that switches the app bar to its scrolled
    background. Set it when the content behind the app bar scrolls.

The background color transitions between the default and scrolled states. When
`prefers-reduced-motion: reduce` is active, the transition is disabled.

## Styling

The component supports `--md-top-app-bar-container-color`,
`--md-top-app-bar-scrolled-container-color`, and `--md-top-app-bar-height`
(default `64px`).
