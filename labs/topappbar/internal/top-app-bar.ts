/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html, LitElement, nothing} from 'lit';
import {property} from 'lit/decorators.js';
import {classMap} from 'lit/directives/class-map.js';

import {ARIAMixinStrict} from '../../../internal/aria/aria.js';
import {mixinDelegatesAria} from '../../../internal/aria/delegate.js';

// Separate variable needed for closure.
const topAppBarBaseClass = mixinDelegatesAria(LitElement);

/**
 * A top app bar with navigation, title and action slots.
 */
export class TopAppBar extends topAppBarBaseClass {
  /**
   * Whether the app bar is in its scrolled state. Set this when the content
   * behind the app bar scrolls to switch to the scrolled background.
   */
  @property({type: Boolean, reflect: true}) scrolled = false;

  protected override render() {
    // Needed for closure conformance.
    const {ariaLabel, ariaDescription} = this as ARIAMixinStrict;
    return html`
      <header
        class="md3-top-app-bar ${classMap(
          this.getRenderClasses(),
        )}"
        aria-label=${ariaLabel || nothing}
        aria-description=${ariaDescription || nothing}>
        <div class="md3-top-app-bar__navigation">
          <slot name="navigation"></slot>
        </div>
        <div class="md3-top-app-bar__title">
          <slot name="title"></slot>
        </div>
        <div class="md3-top-app-bar__actions">
          <slot name="actions"></slot>
        </div>
      </header>
    `;
  }

  private getRenderClasses() {
    return {
      'md3-top-app-bar--scrolled': this.scrolled,
    };
  }
}
