/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {CSSResultOrNative} from 'lit';
import {customElement} from 'lit/decorators.js';

import {Pagination} from './internal/pagination.js';
import {styles} from './internal/pagination-styles.cssresult.js';

declare global {
  interface HTMLElementTagNameMap {
    'md-pagination': MdPagination;
  }
}

/**
 * A pagination control with native page links and previous/next actions.
 *
 * @final
 * @suppress {visibility}
 */
@customElement('md-pagination')
export class MdPagination extends Pagination {
  static override styles: CSSResultOrNative[] = [styles];
}
