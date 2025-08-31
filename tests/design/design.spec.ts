import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const sizes = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
];

test.describe('UI design checks', () => {
  for (const s of sizes) {
    test(`layout responsive - ${s.name}`, async ({ page }) => {
      await page.setViewportSize({ width: s.width, height: s.height });
      await page.goto('/');
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();

      // Check that rows stack and no horizontal overflow
      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(hasOverflow).toBeFalsy();
    });
  }

  test('dark mode aesthetic and focus rings', async ({ page }) => {
    await page.goto('/');
    const header = page.getByRole('banner');
    // Allow gradient backgrounds (not pure transparent). Check that background-image or color is set
    const hasBg = await header.evaluate(el => {
      const cs = getComputedStyle(el as HTMLElement);
      return cs.backgroundImage !== 'none' || (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)');
    });
    expect(hasBg).toBeTruthy();
    // Focus visible rings on buttons
    const transposeMinus = page.getByRole('button', { name: 'Transpose down' });
    await transposeMinus.focus();
    const ringColor = await transposeMinus.evaluate((el) => getComputedStyle(el).outline || getComputedStyle(el).boxShadow);
    expect(ringColor).toBeTruthy();
  });

  test('hover transitions present on interactive elements', async ({ page }) => {
    await page.goto('/');
    const btn = page.getByRole('button', { name: 'Transpose up' });
    const duration = await btn.evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(parseFloat(duration)).toBeGreaterThan(0);
  });

  test('Chord dropdown opens, items readable and aligned', async ({ page }) => {
    await page.goto('/');
    // Click first beat
    const beat = page.locator('[aria-haspopup="menu"]').first();
    await beat.click();
    const menu = page.locator('[role="menu"]');
    await expect(menu).toBeVisible();
    // Buttons have readable size
    const firstItem = menu.getByRole('button').first();
    const rect = await firstItem.boundingBox();
    expect(rect?.height ?? 0).toBeGreaterThanOrEqual(28);
  });

  test('Basic a11y via axe', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toHaveLength(0);
  });
});
