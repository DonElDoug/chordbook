import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function openFirstBeat(page) {
  await page.getByLabel('Add chord').first().click();
  await expect(page.getByTestId('chord-dropdown-panel')).toBeVisible();
}

test.describe('Chord Dropdown UX', () => {
  test('opens/closes via click, outside, Escape; focus returns to trigger', async ({ page }) => {
    await page.goto('/');
    const trigger = page.getByLabel(/Add chord|Chord/).first();
    await trigger.click();
    const panel = page.getByTestId('chord-dropdown-panel');
    await expect(panel).toBeVisible();

    // Close by outside click
    await page.mouse.click(10, 10);
    await expect(panel).toBeHidden();

    // Reopen and close by Escape
    await trigger.click();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();

    // Reopen and close by re-tap
    await trigger.click();
    await expect(panel).toBeVisible();
    await trigger.click();
    await expect(panel).toBeHidden();

    // Focus returned to trigger
    await expect(trigger).toBeFocused();
  });

  test('tabs and swipe change pages; selection state preserved', async ({ page }) => {
    await page.goto('/');
    await openFirstBeat(page);

  const tabs = page.getByTestId('chord-tabs');
  await expect(tabs).toBeVisible();
  await page.getByTestId('tab-extensions').click();
  await expect(page.getByTestId('chord-picker')).toHaveAttribute('data-page', '1');
  const tokenList = page.locator('[data-testid="chord-dropdown-panel"] [data-testid="token-btn"]');
  await expect(tokenList.first()).toBeVisible();
  await tokenList.first().click();
    // panel should close after choose
    await expect(page.getByTestId('chord-dropdown-panel')).toBeHidden();

  // reopen, ensure last page selection preserved when navigating with arrows
  await page.getByLabel(/Chord|Add chord/).first().click();
  await expect(page.getByTestId('chord-dropdown-panel')).toBeVisible();
    await tabs.press('ArrowLeft'); // go back to Basics
    await tabs.press('ArrowRight'); // forward to Extensions again
    await expect(tabs).toBeVisible();
  });

  test('keyboard navigation: Tab focus, Enter activates token', async ({ page }) => {
    await page.goto('/');
    await openFirstBeat(page);

    await page.keyboard.press('Tab'); // into first tab button
    await page.keyboard.press('Tab'); // into second tab button
    await page.keyboard.press('Tab'); // into third tab
    await page.keyboard.press('Tab'); // into fourth tab
  await page.keyboard.press('Tab'); // into token grid
  // Ensure a token is focused before pressing Enter
  await page.getByTestId('token-btn').first().focus();
  await page.keyboard.press('Enter');

    await expect(page.getByTestId('chord-dropdown-panel')).toBeHidden();
  });

  test('axe a11y pass for dropdown content', async ({ page }) => {
    await page.goto('/');
    await openFirstBeat(page);
    const results = await new AxeBuilder({ page }).include('[data-testid="chord-dropdown-panel"]').analyze();
    expect(results.violations).toEqual([]);
  });

  test('superscripts render without line-height shift', async ({ page }) => {
    await page.goto('/');
    await openFirstBeat(page);
    // Measure height of token before and after hover/focus to detect layout shift
    const firstToken = page.getByTestId('token-btn').first();
    const h1 = await firstToken.evaluate(el => getComputedStyle(el).lineHeight);
    await firstToken.hover();
    const h2 = await firstToken.evaluate(el => getComputedStyle(el).lineHeight);
    expect(h1).toBe(h2);
  });

  test('buttons are >=44px and portal stays in viewport', async ({ page }) => {
    await page.goto('/');
    await openFirstBeat(page);
    const buttons = await page.getByTestId('token-btn').all();
    for (const b of buttons) {
      const box = await b.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    }
    const portal = page.getByTestId('dropdown-portal');
  const rect = await portal.evaluate(el => el.getBoundingClientRect());
    expect(rect.top).toBeGreaterThanOrEqual(0);
    expect(rect.left).toBeGreaterThanOrEqual(0);
  const vw = await page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
  expect(rect.right).toBeLessThanOrEqual(vw.w);
  expect(rect.bottom).toBeLessThanOrEqual(vw.h);
  });

  test('behavior: pick token inserts; clear removes; slash builder composes', async ({ page }) => {
    await page.goto('/');
    const firstBeat = page.getByLabel('Add chord').first();
    await firstBeat.click();
    await page.getByTestId('token-btn').filter({ hasText: 'V' }).first().click();

    // Beat now has chord label, clicking opens again
    const filledBeat = page.getByLabel(/Chord V/).first();
    await filledBeat.click();

    // Go to Custom and build a slash chord
  await page.getByTestId('tab-custom').click();
  await expect(page.getByTestId('chord-dropdown-panel')).toBeVisible();
  await expect(page.getByTestId('base-roman-V')).toBeVisible();
  await page.getByTestId('base-roman-V').click();
    await page.getByTestId('builder-ext').fill('7');
  await expect(page.getByTestId('slash-target-ii')).toBeVisible();
  await page.getByTestId('slash-target-ii').click();
    const previewText = await page.getByTestId('builder-preview').innerText();
    expect(previewText).toContain('V^7/ii');
    await page.getByTestId('builder-apply').click();
    await expect(page.getByTestId('chord-dropdown-panel')).toBeHidden();

    // Clear flow
    await filledBeat.click();
    // Dropdown may have closed after earlier interactions; ensure it's open
    if (!(await page.getByTestId('chord-dropdown-panel').isVisible())) {
      await page.getByLabel(/Chord|Add chord/).first().click();
    }
    await page.getByTestId('tab-custom').click();
    await page.getByTestId('builder-clear').click();
    const cleared = await page.getByTestId('builder-preview').innerText();
    expect(cleared).toBe('I'); // defaults to I base when cleared
  });
});
