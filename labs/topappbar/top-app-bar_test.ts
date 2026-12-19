/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html} from 'lit';

import {Environment} from '../../testing/environment.js';

import {MdTopAppBar} from './top-app-bar.js';

describe('md-top-app-bar', () => {
  const env = new Environment();

  async function setupTest() {
    const root = env.render(html`
      <md-top-app-bar aria-label="Main">
        <button slot="navigation" aria-label="Menu">menu</button>
        <span slot="title">Page title</span>
        <button slot="actions" aria-label="More">more</button>
      </md-top-app-bar>
    `);
    const bar = root.querySelector('md-top-app-bar') as MdTopAppBar;
    await env.waitForStability();
    return {bar, root};
  }

  it('renders navigation, title and actions slots', async () => {
    const {bar} = await setupTest();
    const navigationSlot = bar.renderRoot.querySelector(
      'slot[name="navigation"]',
    ) as HTMLSlotElement;
    const titleSlot = bar.renderRoot.querySelector(
      'slot[name="title"]',
    ) as HTMLSlotElement;
    const actionsSlot = bar.renderRoot.querySelector(
      'slot[name="actions"]',
    ) as HTMLSlotElement;
    expect(navigationSlot.assignedElements({flatten: true}).length).toBe(1);
    expect(titleSlot.assignedElements({flatten: true}).length).toBe(1);
    expect(actionsSlot.assignedElements({flatten: true}).length).toBe(1);
    const header = bar.renderRoot.querySelector('header.md3-top-app-bar');
    expect(header?.getAttribute('aria-label')).toBe('Main');
  });

  it('switches the background class and reflected attribute when scrolled', async () => {
    const {bar} = await setupTest();
    const header = bar.renderRoot.querySelector(
      'header.md3-top-app-bar',
    ) as HTMLElement;
    expect(bar.scrolled).toBeFalse();
    expect(bar.hasAttribute('scrolled')).toBeFalse();
    expect(header.classList.contains('md3-top-app-bar--scrolled')).toBeFalse();

    bar.scrolled = true;
    await env.waitForStability();
    expect(bar.hasAttribute('scrolled')).toBeTrue();
    expect(header.classList.contains('md3-top-app-bar--scrolled')).toBeTrue();

    bar.scrolled = false;
    await env.waitForStability();
    expect(bar.hasAttribute('scrolled')).toBeFalse();
    expect(header.classList.contains('md3-top-app-bar--scrolled')).toBeFalse();
  });

  it('supports reduced motion for background transitions', () => {
    const sheet = (() => {
      const style = MdTopAppBar.styles[0];
      return style instanceof CSSStyleSheet ? style : style.styleSheet!;
    })();
    const css = [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
    expect(css).toContain('prefers-reduced-motion');
    expect(css).toContain('transition');
    expect(css).toContain('background-color');
  });
});
