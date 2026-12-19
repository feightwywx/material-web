# Pagination (labs)

`md-pagination` renders a current page with numbered native page links,
previous/next actions, disabled boundary states, and `aria-current="page"` on
the current link.

```html
<md-pagination page="2" total="8"></md-pagination>
```

## API

*   `page`: current page, starting at `1`.
*   `total`: total number of pages.
*   `label`: accessible label for the navigation landmark (default
    `Pagination`).
*   `previous-label`, `next-label`: localizable accessible labels for the
    previous and next actions.
*   `page-label`: localizable accessible label template for page links. `{page}`
    and `{total}` are replaced with the page number and total pages.
*   `href`: URL template for page links (default `?page={page}`). Set to an
    empty string to omit `href`.
*   `getPageHref(page)`: optional function that returns the URL for a page.
*   `getPageLabel(page)`: optional function that returns the accessible label
    for a page.
*   `page-change` event: `CustomEvent<{page, previousPage}>`, cancelable.

Page numbers and enabled previous/next actions follow native links. Cancel
`page-change` to prevent navigation. The destination page supplies the new page number. Use `href=""` for
in-place paging with buttons. Each control has a 48×48px click
target with a 40×40px visual surface.

## Styling

Use `--md-pagination-item-color`, `--md-pagination-active-container-color`,
`--md-pagination-active-color`, and `--md-pagination-hover-container-color` to
customize the colors.
