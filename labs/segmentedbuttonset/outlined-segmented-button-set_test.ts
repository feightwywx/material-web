/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html} from 'lit';

import {Environment} from '../../testing/environment.js';

import '../segmentedbutton/outlined-segmented-button.js';
import {MdOutlinedSegmentedButton} from '../segmentedbutton/outlined-segmented-button.js';

import './outlined-segmented-button-set.js';
import {MdOutlinedSegmentedButtonSet} from './outlined-segmented-button-set.js';

describe('md-outlined-segmented-button-set', () => {
  const env = new Environment();

  async function setupTest(multiselect = false) {
    const root = env.render(html`
      <md-outlined-segmented-button-set ?multiselect=${multiselect}>
        <md-outlined-segmented-button label="One">
        </md-outlined-segmented-button>
        <md-outlined-segmented-button label="Two">
        </md-outlined-segmented-button>
        <md-outlined-segmented-button label="Three" selected>
        </md-outlined-segmented-button>
      </md-outlined-segmented-button-set>
    `);
    const set = root.querySelector(
      'md-outlined-segmented-button-set',
    ) as MdOutlinedSegmentedButtonSet;
    await env.waitForStability();
    return {set};
  }

  it('deselects other buttons before dispatching the selection event in single-select mode', async () => {
    const {set} = await setupTest();
    const buttons = [...set.buttons];
    const statesInListener: boolean[][] = [];
    let detail: {button: MdOutlinedSegmentedButton; selected: boolean; index: number} | undefined;
    set.addEventListener('segmented-button-set-selection', (event) => {
      const customEvent = event as CustomEvent<{
        button: MdOutlinedSegmentedButton;
        selected: boolean;
        index: number;
      }>;
      statesInListener.push(buttons.map((button) => button.selected));
      detail = customEvent.detail;
    });

    set.setButtonSelected(0, true);

    expect(statesInListener).toEqual([[true, false, false]]);
    expect(detail).toEqual(jasmine.objectContaining({index: 0, selected: true}));
    expect(detail?.button).toBe(buttons[0]);
    expect(buttons.map((button) => button.selected)).toEqual([true, false, false]);
  });

  it('deselects other buttons before dispatching the selection event on interaction', async () => {
    const {set} = await setupTest();
    const buttons = [...set.buttons];
    const statesInListener: boolean[][] = [];
    set.addEventListener('segmented-button-set-selection', () => {
      statesInListener.push(buttons.map((button) => button.selected));
    });

    const secondButton = buttons[1].renderRoot.querySelector('button');
    secondButton?.click();

    expect(statesInListener).toEqual([[false, true, false]]);
    expect(buttons.map((button) => button.selected)).toEqual([false, true, false]);
  });

  it('does not unselect the selected button in single-select mode', async () => {
    const {set} = await setupTest();
    const selectionHandler = jasmine.createSpy('selection');
    set.addEventListener('segmented-button-set-selection', selectionHandler);

    set.setButtonSelected(2, false);

    expect(selectionHandler).not.toHaveBeenCalled();
    expect(set.buttons[2].selected).toBeTrue();
  });

  it('preserves multiselect semantics', async () => {
    const {set} = await setupTest(true);
    const buttons = [...set.buttons];
    const statesInListener: boolean[][] = [];
    const details: Array<{index: number; selected: boolean}> = [];
    set.addEventListener('segmented-button-set-selection', (event) => {
      const customEvent = event as CustomEvent<{index: number; selected: boolean}>;
      statesInListener.push(buttons.map((button) => button.selected));
      details.push({
        index: customEvent.detail.index,
        selected: customEvent.detail.selected,
      });
    });

    set.setButtonSelected(0, true);
    set.setButtonSelected(1, true);
    set.setButtonSelected(2, false);

    expect(statesInListener).toEqual([
      [true, false, true],
      [true, true, true],
      [true, true, false],
    ]);
    expect(details).toEqual([
      {index: 0, selected: true},
      {index: 1, selected: true},
      {index: 2, selected: false},
    ]);
    expect(buttons.map((button) => button.selected)).toEqual([true, true, false]);
  });
});
