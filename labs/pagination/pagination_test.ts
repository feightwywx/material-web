/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {html} from 'lit';

import {Environment} from '../../testing/environment.js';

import {MdPagination} from './pagination.js';

describe('md-pagination', () => {
  const env = new Environment();

  async function setupTest(page = 1, total = 5) {
    const root = env.render(html`
      <md-pagination page=${page} total=${total}></md-pagination>
    `);
    const pagination = root.querySelector('md-pagination') as MdPagination;
    await env.waitForStability();
    return pagination;
  }

  it('renders page links, aria-current and previous/next actions', async () => {
    const pagination = await setupTest(2, 5);
    const links = [
      ...pagination.renderRoot.querySelectorAll<HTMLAnchorElement>(
        'a.md3-pagination__page',
      ),
    ];
    expect(links.length).toBe(5);
    expect(links.every((link) => link.hasAttribute('href'))).toBeTrue();
    expect(links[1].getAttribute('href')).toBe('?page=2');
    expect(links[1].getAttribute('aria-current')).toBe('page');
    expect(links[0].getAttribute('aria-current')).toBeNull();
    expect(links[1].getAttribute('aria-label')).toBe('Page 2');

    const previous = pagination.renderRoot.querySelector(
      '.md3-pagination__previous',
    ) as HTMLButtonElement;
    const next = pagination.renderRoot.querySelector(
      '.md3-pagination__next',
    ) as HTMLButtonElement;
    expect(previous.matches('a[href]')).toBeTrue();
    expect(next.matches('a[href]')).toBeTrue();
  });

  it('disables previous at the first page and next at the last page', async () => {
    const first = await setupTest(1, 3);
    const firstPrevious = first.renderRoot.querySelector(
      '.md3-pagination__previous',
    ) as HTMLButtonElement;
    const firstNext = first.renderRoot.querySelector(
      '.md3-pagination__next',
    ) as HTMLButtonElement;
    expect(firstPrevious.disabled).toBeTrue();
    expect(firstNext.matches('a[href]')).toBeTrue();

    first.page = 3;
    await env.waitForStability();
    const lastPrevious = first.renderRoot.querySelector(
      '.md3-pagination__previous',
    ) as HTMLButtonElement;
    const lastNext = first.renderRoot.querySelector(
      '.md3-pagination__next',
    ) as HTMLButtonElement;
    expect(lastPrevious.matches('a[href]')).toBeTrue();
    expect(lastNext.disabled).toBeTrue();
  });

  it('supports localized labels and custom hrefs', async () => {
    const pagination = await setupTest(2, 3);
    pagination.label = 'Seiten';
    pagination.previousLabel = 'Zurück';
    pagination.nextLabel = 'Weiter';
    pagination.pageLabel = 'Seite {page}';
    pagination.getPageHref = (page) => `/items?p=${page}`;
    await env.waitForStability();

    const nav = pagination.renderRoot.querySelector('nav');
    const links = [
      ...pagination.renderRoot.querySelectorAll<HTMLAnchorElement>(
        'a.md3-pagination__page',
      ),
    ];
    const previous = pagination.renderRoot.querySelector(
      '.md3-pagination__previous',
    ) as HTMLButtonElement;
    const next = pagination.renderRoot.querySelector(
      '.md3-pagination__next',
    ) as HTMLButtonElement;
    expect(nav?.getAttribute('aria-label')).toBe('Seiten');
    expect(links[2].getAttribute('aria-label')).toBe('Seite 3');
    expect(links[2].getAttribute('href')).toBe('/items?p=3');
    expect(previous.getAttribute('aria-label')).toBe('Zurück');
    expect(next.getAttribute('aria-label')).toBe('Weiter');

    pagination.getPageLabel = (page) => `Page number ${page}`;
    await env.waitForStability();
    expect(
      pagination.renderRoot
        .querySelectorAll('a.md3-pagination__page')[0]
        .getAttribute('aria-label'),
    ).toBe('Page number 1');
  });

  it('supports in-place paging without href and cancelable link navigation', async () => {
    const pagination = await setupTest(2, 4);
    const next = pagination.renderRoot.querySelector('a[rel=next]')!;
    expect(next.getAttribute('href')).toBe('?page=3');
    pagination.addEventListener('page-change', (event) => event.preventDefault(), {once: true});
    const click = new MouseEvent('click', {cancelable: true});
    next.dispatchEvent(click);
    expect(click.defaultPrevented).toBeTrue();
    expect(pagination.page).toBe(2);

    next.addEventListener('click', (event) => event.preventDefault(), {once: true});
    next.dispatchEvent(new MouseEvent('click', {cancelable: true}));
    await pagination.updateComplete;
    expect(next.getAttribute('href')).toBe('?page=3');
    expect(pagination.page).toBe(2);

    pagination.href = '';
    await pagination.updateComplete;
    pagination.renderRoot.querySelector<HTMLButtonElement>('button[part=next]')!.click();
    expect(pagination.page).toBe(3);
  });

  it('uses 48px click targets and 40px visuals', () => {
    const css = getStyleText(MdPagination.styles);
    expect(css).toContain('48px');
    expect(css).toContain('40px');
    expect(css).toContain('prefers-reduced-motion');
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
