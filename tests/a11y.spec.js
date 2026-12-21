// @ts-check
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Automated WCAG 2.x A/AA scan of the main public pages and of the signed-in app pages, in both themes.
const publicPages = ['index.html', 'startups.html', 'opportunities.html', 'login.html', 'register.html', 'startup-details.html?id=greencart', 'opportunity-details.html?id=zenvoy-technical-cofounder', 'about.html', 'how-it-works.html', 'contact.html'];

async function scan(page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  expect(summary).toEqual([]);
}

for (const theme of ['dark', 'light']) {
  test.describe(`axe: ${theme}`, () => {
    test.beforeEach(async ({ page }) => { await page.addInitScript((t) => localStorage.setItem('catalyst-theme', t), theme); });
    for (const p of publicPages) {
      if (theme === 'light' && p === 'index.html') continue; // the landing page is dark-only by design
      test(p, async ({ page }) => {
        await page.goto('/' + p);
        await page.locator('main h1').first().waitFor();
        await page.waitForTimeout(1200); // let reveal transitions settle
        await scan(page);
      });
    }
    test('signed-in student and founder pages', async ({ page }) => {
      test.setTimeout(120_000);
      await page.goto('/register.html?role=founder');
      await page.getByLabel('Full name').fill('Axe Founder'); await page.getByLabel('Email').fill(`axe-f-${theme}@example.com`); await page.getByLabel('City').fill('Pune');
      await page.getByLabel('Startup name').fill('Axe Labs'); await page.getByLabel('Industry').selectOption('SaaS'); await page.getByLabel(/^Stage/).selectOption('Idea');
      await page.getByLabel('What does your startup do?').fill('Testing accessibility of everything we ship.');
      await page.getByLabel('Password').fill('Sup3rSecret!'); await page.getByLabel(/I agree to the/).check();
      await page.getByRole('button', { name: 'Create founder account' }).click();
      await expect(page).toHaveURL(/founder-dashboard/);
      for (const p of ['founder-dashboard.html', 'my-startup.html', 'manage-opportunities.html', 'applicants.html', 'notifications.html', 'profile.html']) {
        await page.goto('/' + p); await page.locator('main h1').first().waitFor(); await scan(page);
      }
      await page.goto('/manage-opportunities.html?new=1');
      await page.getByRole('dialog').waitFor(); await scan(page);
    });
  });
}
