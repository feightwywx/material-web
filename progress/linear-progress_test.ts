/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {createTokenTests} from '../testing/tokens.js';
import {html} from 'lit';
import {Environment} from '../testing/environment.js';

import {MdLinearProgress} from './linear-progress.js';

describe('<md-linear-progress>', () => {
  describe('.styles', () => {
    createTokenTests(MdLinearProgress.styles);
  });

  describe('render', () => {
    const env = new Environment();

    async function setupTest(value: number, max: number, indeterminate: boolean) {
      const element = env
        .render(html`
          <md-linear-progress
            .value=${value}
            .max=${max}
            ?indeterminate=${indeterminate}>
          </md-linear-progress>
        `)
        .querySelector('md-linear-progress');
      if (!element) {
        throw new Error('Could not query rendered <md-linear-progress>.');
      }
      await env.waitForStability();
      return element;
    }

    it('preserves determinate progress semantics', async () => {
      const element = await setupTest(0.5, 2, false);
      const progress = element.renderRoot.querySelector('.progress');
      const primaryBar =
        element.renderRoot.querySelector<HTMLElement>('.primary-bar');

      expect(progress?.getAttribute('aria-valuenow')).toBe('0.5');
      expect(progress?.getAttribute('aria-valuemax')).toBe('2');
      expect(primaryBar?.style.transform).toMatch(/scaleX\((25%|0\.25)\)/);
    });

    it('uses a full-width static primary bar for indeterminate progress under reduced motion styles', async () => {
      const element = await setupTest(0, 1, true);
      const progress = element.renderRoot.querySelector('.progress');
      const primaryBar =
        element.renderRoot.querySelector<HTMLElement>('.primary-bar');

      expect(progress?.hasAttribute('aria-valuenow')).toBeFalse();
      expect(primaryBar?.style.transform).toMatch(/scaleX\((100%|1)\)/);

      const style = MdLinearProgress.styles[0];
      const sheet =
        style instanceof CSSStyleSheet ? style : style.styleSheet!;
      const reducedMotionRules = [...sheet.cssRules].filter(
        (rule): rule is CSSMediaRule =>
          rule instanceof CSSMediaRule &&
          rule.conditionText.includes('prefers-reduced-motion: reduce'),
      );
      expect(reducedMotionRules.length).toBeGreaterThan(0);
      const cssText = reducedMotionRules
        .flatMap((rule) => [...rule.cssRules].map((child) => child.cssText))
        .join('\n');
      expect(cssText).toContain('.indeterminate .primary-bar');
      expect(cssText).toContain('inset-inline-start: 0');
      expect(cssText).toContain('display: none');
      expect(reducedMotionRules.some((rule) =>
        [...rule.cssRules].some((child) => child instanceof CSSStyleRule &&
          child.selectorText.includes('.primary-bar') &&
          child.style.animationName === 'none'),
      )).toBeTrue();
    });
  });
});
