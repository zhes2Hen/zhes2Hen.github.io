import { expect, test } from '@playwright/test';

let errors: string[] = [];
test.beforeEach(async ({ page, baseURL }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().startsWith(baseURL!) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
});
test.afterEach(() => expect(errors, 'No browser exceptions or failed local assets').toEqual([]));

test('root redirects to English and keeps an incoming homepage anchor', async ({ page }) => {
  await page.goto('/?source=direct#publications');
  await expect(page).toHaveURL(/\/en\/\?source=direct#publications$/);
  await expect(page.locator('h1')).toHaveText('Ruiheng Zheng (郑睿恒)');
  await expect(page.locator('#publications-heading')).toBeInViewport();
});

test('language switching preserves page, query, and anchor across all three languages', async ({ page }) => {
  await page.goto('/en/?source=regression#education');
  await page.locator('[data-language-switch]').selectOption({ label: '简体中文' });
  await expect(page).toHaveURL(/\/zh-CN\/\?source=regression#education$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('h1')).toHaveText('郑睿恒 (Ruiheng Zheng)');
  await expect(page.locator('#education-heading')).toBeInViewport();
  await page.goto('/zh-CN/projects/effective-learning-rate/');
  await page.locator('[data-language-switch]').selectOption({ label: '繁體中文' });
  await expect(page).toHaveURL(/\/zh-TW\/projects\/effective-learning-rate\/$/);
  await expect(page.locator('h1')).toHaveText('有效學習率與預訓練動態');
  await page.locator('[data-language-switch]').selectOption({ label: 'English' });
  await expect(page).toHaveURL(/\/en\/projects\/effective-learning-rate\/$/);
  await expect(page.locator('h1')).toHaveText('Effective learning rate & pretraining dynamics');
});

test('Publication navigates from a project to the homepage without About', async ({ page }) => {
  await page.goto('/en/projects/effective-learning-rate/');
  await expect(page.getByRole('link', { name: 'About', exact: true })).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Primary navigation', exact: true }).getByRole('link', { name: 'Publication', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/#publications$/);
  await expect(page.locator('#publications-heading')).toBeInViewport();
  await expect(page.locator('[data-paper-id]')).toHaveCount(2);
});

test('English abstracts and randomized authorship stay consistent in every language', async ({ page }) => {
  let abstracts: string[] = [];
  for (const lang of ['en', 'zh-CN', 'zh-TW']) {
    await page.goto(`/${lang}/`);
    const papers = page.locator('[data-paper-id]');
    await expect(papers).toHaveCount(2);
    await expect(papers.first().locator('sup[aria-label]')).toHaveCount(2);
    await expect(papers.last().locator('sup[aria-label]')).toHaveCount(0);
    for (const paper of await papers.all()) {
      await expect(paper).toHaveAttribute('lang', 'en');
      await paper.locator('summary').click();
      await expect(paper.locator('[data-paper-abstract]')).toBeVisible();
      expect((await paper.locator('h3 a').getAttribute('href'))).toMatch(/^https:\/\/arxiv.org\/abs\//);
    }
    const current = await page.locator('[data-paper-abstract]').allTextContents();
    if (lang === 'en') abstracts = current;
    else expect(current).toEqual(abstracts);
    await expect(page.getByRole('button', { name: /Cite/ })).toHaveCount(0);
  }
});

test('mobile navigation, language control, and expanded papers fit a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/en/');
  const toggle = page.locator('#mobile-menu-toggle');
  const menu = page.locator('#mobile-menu');
  await expect(page.locator('[data-language-switch]')).toBeInViewport();
  await toggle.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menu).toBeHidden();
  await page.setViewportSize({ width: 320, height: 900 });
  await toggle.click();
  await menu.getByRole('link', { name: 'Publication', exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#publications-heading')).toBeInViewport();
  for (const summary of await page.locator('[data-paper-id] summary').all()) await summary.click();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await toggle.click();
  await menu.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/projects\/$/);
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(2);
  await page.locator('[data-language-switch]').selectOption({ label: '繁體中文' });
  await expect(page).toHaveURL(/\/zh-TW\/projects\/$/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('theme choice survives language and project navigation', async ({ page }) => {
  await page.goto('/en/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode', exact: true }).click();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.locator('[data-language-switch]').selectOption({ label: '简体中文' });
  await expect(page).toHaveURL(/\/zh-CN\/$/);
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.goto('/zh-CN/projects/learning-rate-schedules/');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: '切换到深色模式', exact: true })).toBeVisible();
});
