/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html, LitElement, nothing, PropertyValues} from 'lit';
import {property, queryAssignedElements} from 'lit/decorators.js';

import {ARIAMixinStrict} from '../../../internal/aria/aria.js';
import {mixinDelegatesAria} from '../../../internal/aria/delegate.js';

import {NavigationRailItem} from './navigation-rail-item.js';

// Separate variable needed for closure.
const navigationRailBaseClass = mixinDelegatesAria(LitElement);

/**
 * A vertical navigation rail for switching between top-level destinations.
 *
 * @fires navigation-rail-activated {CustomEvent<{item: NavigationRailItem, activeIndex: number}>}
 * Dispatched whenever the active destination changes. --bubbles --composed
 */
export class NavigationRail extends navigationRailBaseClass {
  /** Index of the active destination item. */
  @property({type: Number, attribute: 'active-index'}) activeIndex = 0;

  /** Alias for `activeIndex`. */
  get selectedIndex() {
    return this.activeIndex;
  }

  set selectedIndex(value: number) {
    this.activeIndex = value;
  }

  /** The destination items assigned to the default slot. */
  items: NavigationRailItem[] = [];

  @queryAssignedElements({flatten: true})
  private readonly itemElements!: NavigationRailItem[];
  private initializedItems = false;

  override firstUpdated(changedProperties: PropertyValues<NavigationRail>) {
    super.firstUpdated(changedProperties);
    this.syncItems();
  }

  protected override render() {
    // Needed for closure conformance.
    const {ariaLabel, ariaDescription} = this as ARIAMixinStrict;
    return html`
      <nav
        class="md3-navigation-rail"
        aria-label=${ariaLabel || nothing}
        aria-description=${ariaDescription || nothing}
        @navigation-rail-item-interaction=${this.handleItemInteraction}>
        <div class="md3-navigation-rail__items">
          <slot @slotchange=${this.handleSlotChange}></slot>
        </div>
        <div class="md3-navigation-rail__bottom">
          <slot name="bottom"></slot>
        </div>
      </nav>
    `;
  }

  protected override updated(
    changedProperties: PropertyValues<NavigationRail>,
  ) {
    if (changedProperties.has('activeIndex')) {
      this.updateActiveItems();
      const item = this.items[this.activeIndex];
      if (item) {
        this.dispatchEvent(
          new CustomEvent('navigation-rail-activated', {
            detail: {item, activeIndex: this.activeIndex},
            bubbles: true,
            composed: true,
          }),
        );
      }
    }
  }

  private handleSlotChange() {
    this.syncItems();
  }

  private syncItems() {
    this.items = [...this.itemElements];
    if (!this.initializedItems) {
      this.initializedItems = true;
      if (!this.hasAttribute('active-index') && this.activeIndex === 0) {
        const activeIndex = this.items.findIndex((item) => item.active);
        if (activeIndex > 0) {
          this.activeIndex = activeIndex;
        }
      }
    }
    this.updateActiveItems();
  }

  private updateActiveItems() {
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item) {
        item.active = i === this.activeIndex;
      }
    }
  }

  private handleItemInteraction(event: CustomEvent<{item: NavigationRailItem}>) {
    const item = event.detail?.item ?? (event.target as NavigationRailItem);
    const index = this.items.indexOf(item);
    if (index === -1 || item?.disabled) {
      return;
    }

    this.activeIndex = index;
  }
}
