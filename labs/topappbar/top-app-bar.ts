/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {CSSResultOrNative} from 'lit';
import {customElement} from 'lit/decorators.js';

import {TopAppBar} from './internal/top-app-bar.js';
import {styles} from './internal/top-app-bar-styles.cssresult.js';

declare global {
  interface HTMLElementTagNameMap {
    'md-top-app-bar': MdTopAppBar;
  }
}

/**
 * A top app bar with navigation, title and action slots.
 *
 * @final
 * @suppress {visibility}
 */
@customElement('md-top-app-bar')
export class MdTopAppBar extends TopAppBar {
  static override styles: CSSResultOrNative[] = [styles];
}
