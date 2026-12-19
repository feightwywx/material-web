/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import '../../../focus/md-focus-ring.js';
import '../../../ripple/ripple.js';

import {html, LitElement, nothing} from 'lit';
import {property, query} from 'lit/decorators.js';
import {classMap} from 'lit/directives/class-map.js';

import {ARIAMixinStrict} from '../../../internal/aria/aria.js';
import {mixinDelegatesAria} from '../../../internal/aria/delegate.js';
import {safeHref} from '../../../internal/directives/safe-href.js';

// Separate variable needed for closure.
const navigationRailItemBaseClass = mixinDelegatesAria(LitElement);

/**
 * A destination item for `md-navigation-rail`.
 *
 * @fires navigation-rail-item-interaction {CustomEvent<{item: NavigationRailItem}>}
 * Dispatched when the item is activated. --bubbles --composed
 */
export class NavigationRailItem extends navigationRailItemBaseClass {
  /** Whether this destination is the current destination. */
  @property({type: Boolean, reflect: true}) active = false;

  /** Whether the item is disabled. */
  @property({type: Boolean, reflect: true}) disabled = false;

  /** The visible label text. Default slot content takes precedence. */
  @property() label = '';

  /** Optional URL. When set, the item renders as a native link. */
  @property() href = '';

  /** Link target, used when `href` is set. */
  @property() target: '_blank' | '_parent' | '_self' | '_top' | '' = '';

  /** Link rel, used when `href` is set. */
  @property() rel = '';

  /** Link download filename, used when `href` is set. */
  @property() download = '';

  /** Alias for `active`. */
  get selected() {
    return this.active;
  }

  set selected(value: boolean) {
    this.active = value;
  }

  @query('.md3-navigation-rail-item')
  private readonly interactiveElement!: HTMLElement | null;

  override focus() {
    this.interactiveElement?.focus();
  }

  override blur() {
    this.interactiveElement?.blur();
  }

  protected override render() {
    // Needed for closure conformance.
    const {ariaLabel, ariaDescription} = this as ARIAMixinStrict;
    const classes = {
      'md3-navigation-rail-item--active': this.active,
      'md3-navigation-rail-item--disabled': this.disabled,
    };
    const content = html`
      <md-focus-ring part="focus-ring" inward></md-focus-ring>
      <span
        class="md3-navigation-rail-item__icon-container"
        aria-hidden="true">
        <span class="md3-navigation-rail-item__indicator"></span>
        <md-ripple
          for="control"
          ?disabled=${this.disabled}
          class="md3-navigation-rail-item__ripple"></md-ripple>
        <span
          class="md3-navigation-rail-item__icon md3-navigation-rail-item__icon--inactive">
          <slot name="inactive-icon"></slot>
        </span>
        <span
          class="md3-navigation-rail-item__icon md3-navigation-rail-item__icon--active">
          <slot name="active-icon"></slot>
        </span>
      </span>
      <span
        class="md3-navigation-rail-item__label"
        aria-hidden=${ariaLabel ? 'true' : 'false'}>
        <slot>${this.label}</slot>
      </span>
    `;

    if (this.href) {
      return html`<a
        id="control"
        class="md3-navigation-rail-item ${classMap(classes)}"
        href=${safeHref(this.href)}
        target=${this.target || nothing}
        rel=${this.rel || nothing}
        download=${this.download || nothing}
        aria-label=${ariaLabel || nothing}
        aria-description=${ariaDescription || nothing}
        aria-current=${this.active ? 'page' : nothing}
        aria-disabled=${this.disabled || nothing}
        tabindex=${this.disabled ? -1 : nothing}
        @click=${this.handleClick}>
        ${content}
      </a>`;
    }

    return html`<button
      id="control"
      type="button"
      class="md3-navigation-rail-item ${classMap(classes)}"
      ?disabled=${this.disabled}
      aria-label=${ariaLabel || nothing}
      aria-description=${ariaDescription || nothing}
      aria-current=${this.active ? 'page' : nothing}
      @click=${this.handleClick}>
      ${content}
    </button>`;
  }

  private handleClick(event: MouseEvent) {
    if (this.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    this.dispatchEvent(
      new CustomEvent('navigation-rail-item-interaction', {
        detail: {item: this},
        bubbles: true,
        composed: true,
      }),
    );
  }
}
