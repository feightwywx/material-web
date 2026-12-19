/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html} from 'lit';

import {Environment} from '../../testing/environment.js';

import './navigation-drawer-modal.js';
import {MdNavigationDrawerModal} from './navigation-drawer-modal.js';

describe('md-navigation-drawer-modal', () => {
  const env = new Environment();

  async function setupTest(opened = false, pivot: 'start' | 'end' = 'end') {
    const root = env.render(html`
      <button id="opener">Open</button>
      <md-navigation-drawer-modal ?opened=${opened} pivot=${pivot}>
        <div>Drawer content</div>
      </md-navigation-drawer-modal>
    `);
    const drawer = root.querySelector(
      'md-navigation-drawer-modal',
    ) as MdNavigationDrawerModal;
    const opener = root.querySelector('button') as HTMLButtonElement;
    await env.waitForStability();
    const dialog = drawer.renderRoot.querySelector(
      'dialog',
    ) as HTMLDialogElement;
    const panel = drawer.renderRoot.querySelector(
      '.md3-navigation-drawer-modal',
    ) as HTMLElement;
    const scrim = drawer.renderRoot.querySelector(
      '.md3-navigation-drawer-modal__scrim',
    ) as HTMLElement;
    return {drawer, opener, dialog, panel, scrim, root};
  }

  async function openDrawer(
    drawer: MdNavigationDrawerModal,
    dialog: HTMLDialogElement,
  ) {
    drawer.opened = true;
    await env.waitForStability();
    expect(dialog.open).toBeTrue();
    jasmine.clock().tick(225);
  }

  it('renders a native dialog and starts closed', async () => {
    const {drawer, dialog, panel} = await setupTest();
    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog.open).toBeFalse();
    expect(drawer.opened).toBeFalse();
    expect(
      panel.classList.contains('md3-navigation-drawer-modal--opened'),
    ).toBeFalse();
  });

  it('opens with showModal and emits the changed event after 225ms', async () => {
    const {drawer, dialog} = await setupTest();
    const changed = jasmine.createSpy('navigation-drawer-changed');
    drawer.addEventListener('navigation-drawer-changed', changed);

    drawer.opened = true;
    await env.waitForStability();

    expect(dialog.open).toBeTrue();
    expect(changed).not.toHaveBeenCalled();
    jasmine.clock().tick(224);
    expect(changed).not.toHaveBeenCalled();
    jasmine.clock().tick(1);
    expect(changed).toHaveBeenCalledTimes(1);
    expect(changed.calls.mostRecent().args[0].detail).toEqual({opened: true});
  });

  it('closes after 195ms and restores focus to the previously focused element', async () => {
    const {drawer, dialog, opener} = await setupTest();
    opener.focus();
    const changed = jasmine.createSpy('navigation-drawer-changed');
    drawer.addEventListener('navigation-drawer-changed', changed);

    await openDrawer(drawer, dialog);
    changed.calls.reset();

    drawer.opened = false;
    await env.waitForStability();
    expect(dialog.open).toBeTrue();
    expect(changed).not.toHaveBeenCalled();
    jasmine.clock().tick(194);
    expect(dialog.open).toBeTrue();
    expect(changed).not.toHaveBeenCalled();
    jasmine.clock().tick(1);

    expect(dialog.open).toBeFalse();
    expect(changed).toHaveBeenCalledTimes(1);
    expect(changed.calls.mostRecent().args[0].detail).toEqual({opened: false});
    expect(document.activeElement).toBe(opener);
  });

  it('closes on Escape cancel event and keeps the exit duration', async () => {
    const {drawer, dialog} = await setupTest();
    await openDrawer(drawer, dialog);

    const cancelEvent = new Event('cancel', {cancelable: true});
    dialog.dispatchEvent(cancelEvent);

    expect(cancelEvent.defaultPrevented).toBeTrue();
    expect(drawer.opened).toBeFalse();
    await drawer.updateComplete;
    jasmine.clock().tick(194);
    expect(dialog.open).toBeTrue();
    jasmine.clock().tick(1);
    expect(dialog.open).toBeFalse();
  });

  it('closes on Escape keydown', async () => {
    const {drawer, dialog} = await setupTest();
    await openDrawer(drawer, dialog);

    const keydown = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    dialog.dispatchEvent(keydown);

    expect(keydown.defaultPrevented).toBeTrue();
    expect(drawer.opened).toBeFalse();
    await drawer.updateComplete;
    jasmine.clock().tick(195);
    expect(dialog.open).toBeFalse();
  });

  it('closes when the scrim is clicked but not when the panel is clicked', async () => {
    const {drawer, dialog, panel, scrim} = await setupTest();
    await openDrawer(drawer, dialog);

    panel.click();
    expect(drawer.opened).toBeTrue();

    scrim.click();
    expect(drawer.opened).toBeFalse();
    await drawer.updateComplete;
    jasmine.clock().tick(195);
    expect(dialog.open).toBeFalse();
  });

  it('updates the pivot classes', async () => {
    const {drawer, dialog, panel} = await setupTest(false, 'start');
    expect(
      panel.classList.contains('md3-navigation-drawer-modal--pivot-at-start'),
    ).toBeTrue();
    expect(
      dialog.classList.contains(
        'md3-navigation-drawer-modal-dialog--pivot-at-start',
      ),
    ).toBeTrue();

    drawer.pivot = 'end';
    await env.waitForStability();
    expect(
      panel.classList.contains('md3-navigation-drawer-modal--pivot-at-start'),
    ).toBeFalse();
    expect(
      dialog.classList.contains(
        'md3-navigation-drawer-modal-dialog--pivot-at-start',
      ),
    ).toBeFalse();
  });

  it('skips transition delays when prefers-reduced-motion is set', async () => {
    const mediaQueryList = {
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {
        return false;
      },
    } as MediaQueryList;
    spyOn(window, 'matchMedia').and.returnValue(mediaQueryList);

    const {drawer, dialog} = await setupTest();
    const changed = jasmine.createSpy('navigation-drawer-changed');
    drawer.addEventListener('navigation-drawer-changed', changed);

    drawer.opened = true;
    await env.waitForStability();
    expect(dialog.open).toBeTrue();
    expect(changed).toHaveBeenCalledTimes(1);
    expect(changed.calls.mostRecent().args[0].detail).toEqual({opened: true});

    drawer.opened = false;
    await env.waitForStability();
    expect(dialog.open).toBeFalse();
    expect(changed).toHaveBeenCalledTimes(2);
    expect(changed.calls.mostRecent().args[0].detail).toEqual({opened: false});
  });

  it('styles open/close durations, backdrop transitions and reduced motion', () => {
    const css = MdNavigationDrawerModal.styles
      .map((style) => {
        const sheet =
          style instanceof CSSStyleSheet ? style : style.styleSheet!;
        return [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
      })
      .join('\n');
    expect(css).toMatch(/225ms|\.225s/);
    expect(css).toMatch(/195ms|\.195s/);
    expect(css).toContain('::backdrop');
    expect(css).toContain('prefers-reduced-motion');
  });
});
