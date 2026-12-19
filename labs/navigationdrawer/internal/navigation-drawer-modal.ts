/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import '../../../elevation/elevation.js';

import {html, isServer, LitElement, nothing, PropertyValues} from 'lit';
import {property, query} from 'lit/decorators.js';
import {classMap} from 'lit/directives/class-map.js';

import {ARIAMixinStrict} from '../../../internal/aria/aria.js';
import {mixinDelegatesAria} from '../../../internal/aria/delegate.js';

const OPEN_DURATION_MS = 225;
const CLOSE_DURATION_MS = 195;

// Separate variable needed for closure.
const navigationDrawerModalBaseClass = mixinDelegatesAria(LitElement);

/**
 * A modal navigation drawer backed by a native `<dialog>` element.
 *
 * @fires navigation-drawer-changed {CustomEvent<{opened: boolean}>}
 * Dispatched whenever the drawer opens or closes --bubbles --composed
 */
export class NavigationDrawerModal extends navigationDrawerModalBaseClass {
  @property({type: Boolean, reflect: true}) opened = false;
  @property() pivot: 'start' | 'end' = 'end';

  @query('dialog') private readonly dialog!: HTMLDialogElement | null;

  private openTimer?: ReturnType<typeof setTimeout>;
  private closeTimer?: ReturnType<typeof setTimeout>;
  private returnFocusElement: HTMLElement | null = null;

  protected override render() {
    // Needed for closure conformance
    const {ariaLabel, ariaDescription, ariaModal} = this as ARIAMixinStrict;
    return html`
      <dialog
        class="md3-navigation-drawer-modal-dialog ${this.getDialogClasses()}"
        aria-label=${ariaLabel || nothing}
        aria-description=${ariaDescription || nothing}
        aria-modal=${ariaModal || nothing}
        @cancel=${this.handleCancel}
        @close=${this.handleDialogClose}
        @click=${this.handleDialogClick}
        @keydown=${this.handleKeyDown}>
        <div
          class="md3-navigation-drawer-modal__scrim"
          @click=${this.handleScrimClick}></div>
        <div
          aria-expanded=${this.opened ? 'true' : 'false'}
          aria-hidden=${!this.opened ? 'true' : 'false'}
          class="md3-navigation-drawer-modal ${this.getRenderClasses()}">
          <md-elevation part="elevation"></md-elevation>
          <div class="md3-navigation-drawer-modal__slot-content">
            <slot></slot>
          </div>
        </div>
      </dialog>
    `;
  }

  private getDialogClasses() {
    return classMap({
      'md3-navigation-drawer-modal-dialog--pivot-at-start':
        this.pivot === 'start',
    });
  }

  private getRenderClasses() {
    return classMap({
      'md3-navigation-drawer-modal--opened': this.opened,
      'md3-navigation-drawer-modal--pivot-at-start': this.pivot === 'start',
    });
  }

  protected override updated(
    changedProperties: PropertyValues<NavigationDrawerModal>,
  ) {
    if (changedProperties.has('opened')) {
      if (this.opened) {
        this.openDrawer();
      } else if (changedProperties.get('opened') !== undefined) {
        this.closeDrawer();
      }
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.clearTimers();
    if (this.dialog?.open) {
      this.dialog.close();
    }
  }

  private openDrawer() {
    this.clearTimers();
    if (isServer || !this.isConnected) {
      return;
    }

    const dialog = this.dialog;
    if (!dialog) {
      return;
    }

    if (!dialog.open) {
      const activeElement = document.activeElement;
      this.returnFocusElement =
        activeElement instanceof HTMLElement ? activeElement : null;
      dialog.showModal();
    }

    const notifyOpened = () => {
      if (this.opened) {
        this.dispatchDrawerChanged(this.opened);
      }
    };

    if (this.shouldReduceMotion()) {
      notifyOpened();
      return;
    }

    this.openTimer = setTimeout(() => {
      this.openTimer = undefined;
      notifyOpened();
    }, OPEN_DURATION_MS);
  }

  private closeDrawer() {
    this.clearTimers();
    if (isServer) {
      return;
    }

    const finishClose = () => {
      if (this.opened) {
        return;
      }

      if (this.dialog?.open) {
        this.dialog.close();
      }
      this.restoreFocus();
      this.dispatchDrawerChanged(false);
    };

    if (this.shouldReduceMotion() || !this.dialog?.open) {
      finishClose();
      return;
    }

    this.closeTimer = setTimeout(() => {
      this.closeTimer = undefined;
      finishClose();
    }, CLOSE_DURATION_MS);
  }

  private clearTimers() {
    if (this.openTimer !== undefined) {
      clearTimeout(this.openTimer);
      this.openTimer = undefined;
    }
    if (this.closeTimer !== undefined) {
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
  }

  private restoreFocus() {
    const returnFocusElement = this.returnFocusElement;
    this.returnFocusElement = null;
    if (returnFocusElement?.isConnected) {
      returnFocusElement.focus();
    }
  }

  private dispatchDrawerChanged(opened: boolean) {
    this.dispatchEvent(
      new CustomEvent('navigation-drawer-changed', {
        detail: {opened},
        bubbles: true,
        composed: true,
      }),
    );
  }

  private shouldReduceMotion() {
    return (
      !isServer &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private handleCancel(event: Event) {
    if (event.target !== this.dialog) {
      return;
    }
    // Prevent the native dialog from closing immediately so that the exit
    // transition can finish.
    event.preventDefault();
    if (this.opened) {
      this.opened = false;
    }
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault();
      this.opened = false;
    }
  }

  private handleDialogClose() {
    if (!this.dialog?.open && this.opened) {
      this.opened = false;
    }
  }

  private handleDialogClick(event: MouseEvent) {
    const target = event.target;
    if (target === this.dialog || target === this.dialog?.querySelector('.md3-navigation-drawer-modal__scrim')) {
      this.handleScrimClick();
    }
  }

  private handleScrimClick() {
    if (this.opened) {
      this.opened = false;
    }
  }
}
