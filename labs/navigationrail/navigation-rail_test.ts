/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html} from 'lit';

import {Environment} from '../../testing/environment.js';

import {MdNavigationRailItem} from './navigation-rail-item.js';
import {MdNavigationRail} from './navigation-rail.js';

describe('md-navigation-rail', () => {
  const env = new Environment();

  async function setupTest(activeIndex = 1) {
    const root = env.render(html`
      <md-navigation-rail active-index=${activeIndex}>
        <md-navigation-rail-item label="Home">
          <span slot="inactive-icon">home</span>
          <span slot="active-icon">home-filled</span>
        </md-navigation-rail-item>
        <md-navigation-rail-item label="Search" href="/search">
          <span slot="inactive-icon">search</span>
          <span slot="active-icon">search-filled</span>
        </md-navigation-rail-item>
        <md-navigation-rail-item label="Disabled" disabled>
          <span slot="inactive-icon">block</span>
          <span slot="active-icon">block</span>
        </md-navigation-rail-item>
        <button slot="bottom">Settings</button>
      </md-navigation-rail>
    `);
    const rail = root.querySelector('md-navigation-rail') as MdNavigationRail;
    await env.waitForStability();
    return {rail, root};
  }

  it('renders the rail landmark and bottom actions slot', async () => {
    const {rail} = await setupTest();
    const nav = rail.renderRoot.querySelector('nav.md3-navigation-rail');
    const bottomSlot = rail.renderRoot.querySelector('slot[name="bottom"]');
    expect(nav).not.toBeNull();
    expect(bottomSlot).not.toBeNull();
    expect(
      (bottomSlot as HTMLSlotElement).assignedElements({flatten: true}).length,
    ).toBe(1);
  });

  it('syncs active state with activeIndex and emits activation events', async () => {
    const {rail} = await setupTest(1);
    const items = rail.items;
    expect(items.length).toBe(3);
    expect(items.map((item) => item.active)).toEqual([false, true, false]);
    const activated = jasmine.createSpy('navigation-rail-activated');
    rail.addEventListener('navigation-rail-activated', activated);

    rail.activeIndex = 0;
    await env.waitForStability();

    expect(items.map((item) => item.active)).toEqual([true, false, false]);
    expect(activated).toHaveBeenCalledTimes(1);
    expect(activated.calls.mostRecent().args[0].detail).toEqual(
      jasmine.objectContaining({item: items[0], activeIndex: 0}),
    );
  });

  it('activates clicked items and ignores disabled items', async () => {
    const {rail} = await setupTest(0);
    const items = rail.items;
    const firstButton = items[0].renderRoot.querySelector(
      '.md3-navigation-rail-item',
    ) as HTMLElement;
    const disabledButton = items[2].renderRoot.querySelector(
      '.md3-navigation-rail-item',
    ) as HTMLElement;

    disabledButton.click();
    expect(rail.activeIndex).toBe(0);

    firstButton.click();
    expect(rail.activeIndex).toBe(0);
    const searchLink = items[1].renderRoot.querySelector(
      '.md3-navigation-rail-item',
    ) as HTMLElement;
    searchLink.addEventListener('click', (event) => event.preventDefault());
    searchLink.click();
    expect(rail.activeIndex).toBe(1);
  });

  it('renders links with href and aria-current for the active item', async () => {
    const {rail} = await setupTest(1);
    const searchItem = rail.items[1];
    const link = searchItem.renderRoot.querySelector(
      'a.md3-navigation-rail-item',
    ) as HTMLAnchorElement;
    expect(link).not.toBeNull();
    expect(link.getAttribute('href')).toBe('/search');
    expect(link.getAttribute('aria-current')).toBe('page');

    const homeItem = rail.items[0];
    const button = homeItem.renderRoot.querySelector(
      'button.md3-navigation-rail-item',
    ) as HTMLButtonElement;
    expect(button).not.toBeNull();
    expect(button.getAttribute('aria-current')).toBeNull();
    expect(
      homeItem.renderRoot.querySelector('slot[name="active-icon"]'),
    ).not.toBeNull();
    expect(
      homeItem.renderRoot.querySelector('slot[name="inactive-icon"]'),
    ).not.toBeNull();
    expect(
      homeItem.renderRoot
        .querySelector('.md3-navigation-rail-item__label')
        ?.textContent?.trim(),
    ).toBe('Home');
  });

  it('uses the selected alias and exposes focus/blur', async () => {
    const {rail} = await setupTest(0);
    const item = rail.items[0] as MdNavigationRailItem;
    item.selected = true;
    await env.waitForStability();
    expect(item.active).toBeTrue();
    item.focus();
    expect(
      item.renderRoot
        .querySelector('.md3-navigation-rail-item')
        ?.matches(':focus'),
    ).toBeTrue();
  });

  it('sizes the rail at 80px and the active indicator at 56x32', () => {
    const railCss = getStyleText(MdNavigationRail.styles);
    const itemCss = getStyleText(MdNavigationRailItem.styles);
    expect(railCss).toContain('80px');
    expect(itemCss).toContain('56px');
    expect(itemCss).toContain('32px');
    expect(itemCss).toContain('prefers-reduced-motion');
  });
});

function getStyleText(styles: unknown[]) {
  return styles
    .map((style) => {
      const cssStyle = style as CSSResultLike;
      const sheet =
        cssStyle instanceof CSSStyleSheet ? cssStyle : cssStyle.styleSheet!;
      return [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
    })
    .join('\n');
}

interface CSSResultLike {
  styleSheet?: CSSStyleSheet | null;
}
