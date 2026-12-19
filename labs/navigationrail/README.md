# Navigation rail (labs)

`md-navigation-rail` is a vertical navigation landmark for switching between
top-level destinations. It is 80px wide by default and has a 56×32 active
indicator behind each destination icon.

```html
<md-navigation-rail active-index="0" aria-label="Main navigation">
  <md-navigation-rail-item label="Home">
    <md-icon slot="inactive-icon">home</md-icon>
    <md-icon slot="active-icon">home</md-icon>
  </md-navigation-rail-item>
  <md-navigation-rail-item label="Search" href="/search">
    <md-icon slot="inactive-icon">search</md-icon>
    <md-icon slot="active-icon">search</md-icon>
  </md-navigation-rail-item>
  <md-icon-button slot="bottom" aria-label="Settings">
    <md-icon>settings</md-icon>
  </md-icon-button>
</md-navigation-rail>
```

## API

### `md-navigation-rail`

*   `active-index`: index of the active destination (default `0`).
*   Default slot: destination items.
*   `bottom` slot: trailing actions pinned to the bottom of the rail.
*   `navigation-rail-activated` event: `CustomEvent<{item, activeIndex}>`
    dispatched when the active destination changes.

### `md-navigation-rail-item`

*   `label`: visible label text (default slot content takes precedence).
*   `active` / `selected`: marks the destination as current.
*   `disabled`: disables interaction.
*   `href`, `target`, `rel`, `download`: when `href` is set the item renders as a
    native link; otherwise it renders as a native button.
*   `active-icon` and `inactive-icon` slots: selected and unselected icons.
*   Active items set `aria-current="page"` on their native control.
*   `navigation-rail-item-interaction` event: dispatched when the item is
    activated.

## Styling

The component exposes `--md-navigation-rail-container-color` and
`--md-navigation-rail-container-width` (default `80px`), as well as item color
tokens for the active indicator, icons, and labels.
