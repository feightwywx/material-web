/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html, LitElement, nothing} from 'lit';
import {property} from 'lit/decorators.js';

import {ARIAMixinStrict} from '../../../internal/aria/aria.js';
import {mixinDelegatesAria} from '../../../internal/aria/delegate.js';
import {safeHref} from '../../../internal/directives/safe-href.js';

// Separate variable needed for closure.
const paginationBaseClass = mixinDelegatesAria(LitElement);

/**
 * A pagination control with native page links and previous/next actions.
 *
 * @fires page-change {CustomEvent<{page: number, previousPage: number}>}
 * Dispatched when the current page changes. --bubbles --composed --cancelable
 */
export class Pagination extends paginationBaseClass {
  @property({type: Number, reflect: true}) page = 1;
  @property({type: Number, reflect: true}) total = 1;

  /** Accessible label for the pagination navigation landmark. */
  @property() label = 'Pagination';

  /** Accessible label for the previous-page action. */
  @property({attribute: 'previous-label'}) previousLabel = 'Previous page';

  /** Accessible label for the next-page action. */
  @property({attribute: 'next-label'}) nextLabel = 'Next page';

  /**
   * Accessible label template for page links. `{page}` is replaced with the
   * page number.
   */
  @property({attribute: 'page-label'}) pageLabel = 'Page {page}';

  /**
   * URL template for page links. `{page}` is replaced with the page number.
   * Set to an empty string to omit `href` attributes.
   */
  @property() href = '?page={page}';

  /** Optional function that returns a URL for a page. */
  @property({attribute: false})
  getPageHref?: (page: number) => string;

  /** Optional function that returns an accessible label for a page. */
  @property({attribute: false})
  getPageLabel?: (page: number) => string;

  protected override render() {
    // Needed for closure conformance.
    const {ariaLabel, ariaDescription} = this as ARIAMixinStrict;
    const total = this.getTotal();
    const current = this.getCurrentPage(total);
    const pages = Array.from({length: total}, (_, index) => index + 1);
    const navLabel = ariaLabel || this.label;

    return html`
      <nav
        class="md3-pagination"
        aria-label=${navLabel || nothing}
        aria-description=${ariaDescription || nothing}>
        ${this.renderItem(current - 1, current, 'previous')}
        ${pages.map((page) => this.renderItem(page, current))}
        ${this.renderItem(current + 1, current, 'next')}
      </nav>
    `;
  }

  private renderItem(page: number, current: number, kind = 'page') {
    const selected = page === current;
    const disabled = page < 1 || page > this.getTotal();
    const label = kind === 'page' ? this.getAriaLabelForPage(page) :
        kind === 'previous' ? this.previousLabel : this.nextLabel;
    const classes = 'md3-pagination__item md3-pagination__' + kind +
        (selected ? ' md3-pagination__item--current' : '');
    const content = html`<span class="md3-pagination__visual">
      ${kind === 'page' ? page : html`<svg viewBox="0 0 24 24" aria-hidden="true">
        <path d=${kind === 'previous' ?
          'M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z' :
          'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z'}></path>
      </svg>`}
    </span>${kind === 'page'
      ? nothing
      : html`<span class="md3-pagination__sr-only">${label}</span>`}`;
    const href = disabled ? '' : this.getHref(page);
    if (!href) {
      return html`<button type="button" class=${classes}
        part=${selected ? 'page current' : kind}
        aria-label=${label} aria-current=${selected ? 'page' : nothing}
        ?disabled=${disabled} @click=${() => this.selectPage(page)}>
        ${content}
      </button>`;
    }
    return html`<a class=${classes} part=${selected ? 'page current' : kind}
      href=${safeHref(href)} aria-label=${label}
      rel=${kind === 'page' ? nothing : kind === 'previous' ? 'prev' : 'next'}
      aria-current=${selected ? 'page' : nothing}
      @click=${(event: MouseEvent) => this.handlePageClick(event, page)}>
      ${content}
    </a>`;
  }

  private getTotal() {
    const total = Number(this.total);
    if (!Number.isFinite(total)) {
      return 1;
    }
    return Math.max(1, Math.floor(total));
  }

  private getCurrentPage(total: number) {
    const page = Number(this.page);
    if (!Number.isFinite(page)) {
      return 1;
    }
    return Math.min(Math.max(1, Math.floor(page)), total);
  }

  private getHref(page: number) {
    if (this.getPageHref) {
      return this.getPageHref(page);
    }
    return this.href ? this.href.replace(/\{page\}/g, String(page)) : '';
  }

  private getAriaLabelForPage(page: number) {
    if (this.getPageLabel) {
      return this.getPageLabel(page);
    }
    return (this.pageLabel || 'Page {page}').replace(
      /\{page\}/g,
      String(page),
    ).replace(/\{total\}/g, String(this.getTotal()));
  }

  private handlePageClick(event: MouseEvent, page: number) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (!this.selectPage(page, false)) event.preventDefault();
  }

  private selectPage(page: number, updatePage = true) {
    const total = this.getTotal();
    const current = this.getCurrentPage(total);
    const next = Math.min(Math.max(1, Math.floor(page)), total);
    if (next === current) {
      return false;
    }
    const changeEvent = new CustomEvent('page-change', {
      detail: {page: next, previousPage: current},
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (!this.dispatchEvent(changeEvent)) {
      return false;
    }
    // Native navigation reads the href after click handlers and Lit updates.
    if (updatePage) this.page = next;
    return true;
  }
}
