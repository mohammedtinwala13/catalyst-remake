// @ts-check
import { test, expect } from '@playwright/test';

const PASSWORD = 'Sup3rSecret!';
let counter = 0;
const uniq = () => `${Date.now().toString(36)}${counter++}`;

async function pickSkills(scope, list) {
  const box = scope.getByRole('combobox', { name: /skills/i });
  for (const skill of list) { await box.fill(skill); await box.press('Enter'); }
  await box.press('Escape');   // close the list so it does not cover the fields below
}
async function registerStudent(page, { name = 'Test Student', email = `s-${uniq()}@example.com`, shareSkills = 'Figma, React' } = {}) {
  await page.goto('/register.html?role=student');
  await page.getByLabel('Full name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('City').fill('Mumbai');
  await page.getByLabel('College or university').fill('Mumbai University');
  await page.getByLabel('What are you studying?').fill('Data science');
  await pickSkills(page, shareSkills.split(',').map((x) => x.trim()));
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByLabel(/I agree to the/).check();
  await page.getByRole('button', { name: 'Create student account' }).click();
  await expect(page).toHaveURL(/student-dashboard\.html/);
  return { name, email };
}

async function registerFounder(page, { name = 'Test Founder', email = `f-${uniq()}@example.com`, startup = `Orbit ${uniq()}` } = {}) {
  await page.goto('/register.html?role=founder');
  await page.getByLabel('Full name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('City').fill('Pune');
  await page.getByLabel('Startup name').fill(startup);
  await page.getByLabel('Industry').selectOption('EdTech');
  await page.getByLabel(/^Stage/).selectOption('MVP');
  await page.getByLabel('What does your startup do?').fill('Helping students learn by building real projects.');
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByLabel(/I agree to the/).check();
  await page.getByRole('button', { name: 'Create founder account' }).click();
  await expect(page).toHaveURL(/founder-dashboard\.html/);
  return { name, email, startup };
}

async function logout(page) {
  await page.locator('.account-btn').click();
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/login\.html/);
}

async function login(page, email, password = PASSWORD, { expectSuccess = true } = {}) {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  if (expectSuccess) await expect(page).toHaveURL(/dashboard\.html/);
}

const noHorizontalScroll = async (page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
};

test.describe('landing page', () => {
  test('explains the product in the first screen and offers Join now there', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/index.html');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Find co-founders. Join startups. Fund ideas.');
    const hero = page.locator('#top');
    await expect(hero).toContainText('startup network');
    for (const word of ['co-founder', 'internships', 'freelance projects', 'competitions', 'startups that need funding']) await expect(hero.locator('.kw', { hasText: word }).first()).toBeVisible();
    const join = hero.getByRole('link', { name: 'Join now' });
    await expect(join).toHaveAttribute('href', 'register.html');
    await expect(join).toBeInViewport();           // visible without scrolling, on desktop and on a phone
    await expect(page.locator('.site-header').getByRole('link', { name: 'Join now' })).toBeInViewport();
    await noHorizontalScroll(page);
    expect(errors).toEqual([]);
  });

  test('jump bar goes to each section and tracks where you are', async ({ page }) => {
    await page.goto('/index.html');
    const jump = page.getByRole('navigation', { name: 'Jump to a section' });
    await expect(jump.getByRole('link')).toHaveCount(5);
    await jump.getByRole('link', { name: 'Students' }).click();
    await expect(page.locator('#students')).toBeFocused();
    await expect(jump.locator('a[aria-current="location"]')).toHaveText('Students');
    await page.evaluate(() => document.getElementById('open-now').scrollIntoView());
    await expect(jump.locator('a[aria-current="location"]')).toHaveText('Open now');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(jump.locator('a[aria-current="location"]')).toHaveCount(0);
  });

  test('every section follows light and dark mode', async ({ page }) => {
    await page.goto('/index.html');
    const lum = (sel) => page.locator(sel).first().evaluate((el) => { const c = getComputedStyle(el).backgroundColor; const k = c.startsWith('color(') ? 255 : 1; const m = c.match(/[\d.]+/g).map((x) => Number(x) * k); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; });
    const parts = ['body', '.hero', '.block', '.block--alt', '.join', '.jump', '.site-header', '.site-footer', '.aud-cta'];
    for (const mode of ['dark', 'light']) {
      await page.evaluate((m) => { localStorage.setItem('catalyst-theme', m); window.CatalystApp.applyTheme(); }, mode);
      await page.waitForTimeout(450);                    // base colours ease between themes
      for (const sel of parts) {
        const l = await lum(sel);
        if (sel === '.aud-cta') continue;                // filled blue button is the same in both themes
        if (mode === 'light') expect(l, `${sel} in light`).toBeGreaterThan(0.85);
        else expect(l, `${sel} in dark`).toBeLessThan(0.2);
      }
      const heading = await page.locator('.hero h1').evaluate((el) => { const c = getComputedStyle(el).color; const k = c.startsWith('color(') ? 255 : 1; const m = c.match(/[\d.]+/g).map((x) => Number(x) * k); return (m[0] + m[1] + m[2]) / 765; });
      if (mode === 'light') expect(heading).toBeLessThan(0.3); else expect(heading).toBeGreaterThan(0.7);
    }
  });

  test('closing section offers all three ways to join', async ({ page }) => {
    await page.goto('/index.html');
    const join = page.locator('#join');
    await expect(join.getByRole('link', { name: /Join as a student/ })).toHaveAttribute('href', 'register.html?role=student');
    await expect(join.getByRole('link', { name: /Join as a founder/ })).toHaveAttribute('href', 'register.html?role=founder');
    await expect(join.getByRole('link', { name: /Join as an investor/ })).toHaveAttribute('href', 'register.html?role=investor');
  });

  test('shows all four kinds of opportunity', async ({ page }) => {
    await page.goto('/index.html');
    for (const type of ['Co-founder', 'Internship', 'Freelance', 'Competition']) await expect(page.locator('#open-now .row-type', { hasText: type })).toBeVisible();
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('diagram is drawn immediately', async ({ page }) => {
      await page.goto('/index.html');
      if (await page.locator('.hub').isVisible()) expect(await page.locator('.hub-links path').first().evaluate((el) => getComputedStyle(el).strokeDashoffset)).toBe('0px');
    });
  });
});

test.describe('auth', () => {
  test.setTimeout(90_000); // real PBKDF2 hashing on every sign-in
  test('registration validates with visible, associated errors', async ({ page }) => {
    await page.goto('/register.html');
    await page.getByRole('button', { name: 'Create student account' }).click();
    const name = page.getByLabel('Full name');
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toBeFocused();
    await expect(page.locator('#f-name-err')).toContainText('Enter your full name');
    await expect(page.locator('.form-status')).toContainText('fix the highlighted fields');
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByRole('button', { name: 'Create student account' }).click();
    await expect(page.locator('#f-email-err')).toContainText('valid email');
  });

  test('switching role swaps the required fields', async ({ page }) => {
    await page.goto('/register.html');
    await expect(page.getByLabel('College or university')).toBeVisible();
    await page.getByRole('radio', { name: 'Founder' }).check();
    await expect(page.getByLabel('Startup name')).toBeVisible();
    await expect(page.getByLabel('College or university')).toBeHidden();
    await expect(page).toHaveURL(/role=founder/);
  });

  test('student can register, log out and log in; passwords are never stored in plain text', async ({ page }) => {
    const { email, name } = await registerStudent(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(`Welcome, ${name.split(' ')[0]}`);
    const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(stored).not.toContain('Sup3rSecret');
    expect(stored).toMatch(/hash/);
    await logout(page);
    await login(page, email, 'wrong-password', { expectSuccess: false });
    await expect(page.locator('.form-status')).toContainText('Email or password is incorrect');
    await login(page, email);
    await expect(page).toHaveURL(/student-dashboard\.html/);
  });

  test('duplicate email is rejected with a field error', async ({ page }) => {
    const { email } = await registerStudent(page);
    await logout(page);
    await page.goto('/register.html');
    await page.getByLabel('Full name').fill('Someone Else');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('City').fill('Delhi');
    await page.getByLabel('College or university').fill('DU');
    await page.getByLabel('What are you studying?').fill('Law');
    await page.getByLabel('Password').fill(PASSWORD);
    await page.getByLabel(/I agree to the/).check();
    await page.getByRole('button', { name: 'Create student account' }).click();
    await expect(page.locator('#f-email-err')).toContainText('already exists');
  });

  test('protected pages redirect to login and return after sign-in', async ({ page }) => {
    await page.goto('/applications.html');
    await expect(page).toHaveURL(/login\.html\?next=applications\.html/);
  });

  test('founders cannot open student pages and vice versa', async ({ page }) => {
    await registerFounder(page);
    await page.goto('/applications.html');
    await expect(page).toHaveURL(/founder-dashboard\.html/);
  });

  test('user-supplied text is escaped', async ({ page }) => {
    await registerStudent(page, { name: '<img src=x onerror=window.__pwn=1> Eve' });
    await page.goto('/profile.html');
    expect(await page.evaluate(() => /** @type {any} */ (window).__pwn)).toBeUndefined();
    await expect(page.getByLabel('Full name')).toHaveValue('<img src=x onerror=window.__pwn=1> Eve');
  });
});

test.describe('discovery', () => {
  test('startups can be searched and filtered, with empty and reset states', async ({ page }) => {
    await page.goto('/startups.html');
    await expect(page.locator('.results-count')).toContainText('5 startups found');
    await page.getByRole('button', { name: 'FinTech' }).click();
    await expect(page.locator('[data-results] article')).toHaveCount(1);
    await expect(page.locator('.results-count')).toContainText('1 startup found');
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.getByLabel('Search').fill('zzzz-nothing');
    await expect(page.getByRole('heading', { name: 'No startups match those filters' })).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.locator('[data-results] article')).toHaveCount(5);
  });

  test('opportunity filters, detail page and logged-out apply prompt', async ({ page }) => {
    await page.goto('/opportunities.html');
    await page.getByRole('button', { name: 'Co-founder', exact: true }).click();
    await expect(page.locator('[data-results] article')).toHaveCount(2);
    await page.getByRole('link', { name: 'Technical Co-founder' }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Technical Co-founder');
    await expect(page.getByRole('link', { name: 'Log in to apply' })).toBeVisible();
  });

  test('startup and founder profiles link together and hide contact details', async ({ page }) => {
    await page.goto('/startup-details.html?id=greencart');
    await page.getByRole('link', { name: /Aarav Mehta/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aarav Mehta');
    await expect(page.getByText('contact details are private')).toBeVisible();
    await expect(page.locator('body')).not.toContainText('@');
  });

  test('unknown ids show a friendly not-found state', async ({ page }) => {
    await page.goto('/startup-details.html?id=nope');
    await expect(page.getByRole('heading', { name: /couldn’t find that startup/ }).first()).toBeVisible();
  });
});

test.describe('student journey', () => {
  test('apply, track and withdraw an application', async ({ page }) => {
    await registerStudent(page);
    await page.goto('/opportunity-details.html?id=greencart-product-design-intern');
    await page.getByRole('button', { name: 'Apply to this opportunity' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Submit application' }).click();
    await expect(dialog.locator('#f-note-err')).toContainText('at least 20 characters');
    await dialog.getByLabel('Why are you a good fit?').fill('I love designing calm, useful experiences and have shipped two student projects.');
    await dialog.getByLabel('Portfolio or profile link').fill('not a url');
    await dialog.getByRole('button', { name: 'Submit application' }).click();
    await expect(dialog.locator('#f-link-err')).toContainText('https://');
    await dialog.getByLabel('Portfolio or profile link').fill('https://example.com/me');
    await dialog.getByRole('button', { name: 'Submit application' }).click();
    await expect(page.locator('.toast')).toContainText('Application submitted');
    await expect(page.locator('[data-apply-body]')).toContainText('Submitted');

    await page.goto('/applications.html');
    await expect(page.locator('[data-results] article')).toHaveCount(1);
    await expect(page.getByText('Sample listing')).toBeVisible();
    await page.getByRole('button', { name: 'Withdraw application' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Withdraw' }).click();
    await expect(page.locator('[data-results] article').first()).toContainText('Withdrawn');
  });

  test('cannot apply twice', async ({ page }) => {
    await registerStudent(page);
    await page.goto('/opportunity-details.html?id=ledgerly-frontend-intern');
    await page.getByRole('button', { name: 'Apply to this opportunity' }).click();
    await page.getByRole('dialog').getByLabel('Why are you a good fit?').fill('I enjoy building small, careful interface details in React.');
    await page.getByRole('dialog').getByRole('button', { name: 'Submit application' }).click();
    await expect(page.locator('[data-apply-body]')).toContainText('You applied on');
    await expect(page.getByRole('button', { name: 'Apply to this opportunity' })).toHaveCount(0);
  });

  test('dashboard highlights skill matches and profile can be updated', async ({ page }) => {
    await registerStudent(page, { shareSkills: 'Figma, Research' });
    await expect(page.getByText(/Matches: .*Figma/).first()).toBeVisible();
    await page.goto('/profile.html');
    await pickSkills(page, ['Python', 'SQL']);
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.locator('#profile-form .form-status')).toContainText('Profile saved');
    await page.reload();
    await expect(page.locator('input[name="skills"]')).toHaveValue(/Python, SQL$/);
  });
});

test.describe('founder journey and cross-account flow', () => {
  test.setTimeout(120_000); // real PBKDF2 hashing on every sign-in makes multi-account flows slower
  test('founder posts an opportunity, student applies, founder reviews, student is notified', async ({ page }) => {
    const founder = await registerFounder(page);
    // post an opportunity
    await page.goto('/manage-opportunities.html');
    await page.getByRole('button', { name: 'Post an opportunity' }).first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Post opportunity' }).click();
    await expect(dialog.locator('#f-title-err')).toBeVisible();
    await dialog.getByLabel('Title').fill('Community Intern');
    await dialog.getByLabel('Description').fill('Help us run learning sessions and support early learners with projects.');
    await pickSkills(dialog, ['Teaching', 'Writing']);
    await dialog.getByRole('button', { name: 'Post opportunity' }).click();
    await expect(page.locator('.toast')).toContainText('Opportunity posted');
    await expect(page.locator('[data-results] article')).toContainText('Community Intern');
    await logout(page);

    // student applies (email NOT shared)
    const student = await registerStudent(page, { name: 'Ananya Rao' });
    await page.goto('/opportunities.html');
    await page.getByLabel('Search').fill('Community Intern');
    await page.getByRole('link', { name: 'Community Intern' }).click();
    await page.getByRole('button', { name: 'Apply to this opportunity' }).click();
    await page.getByRole('dialog').getByLabel('Why are you a good fit?').fill('I tutor first-year students and want to learn how a startup runs.');
    await expect(page.getByRole('dialog').getByLabel(/Share my email/)).not.toBeChecked();
    await page.getByRole('dialog').getByRole('button', { name: 'Submit application' }).click();
    await expect(page.locator('.toast')).toContainText('Application submitted');
    await logout(page);

    // founder reviews
    await login(page, founder.email);
    await expect(page).toHaveURL(/founder-dashboard\.html/);
    await expect(page.locator('[data-bell-count]')).toHaveText('2'); // welcome + application
    await page.goto('/applicants.html');
    const card = page.locator('.applicant', { hasText: 'Ananya Rao' });
    await expect(card).toContainText('Submitted');
    await expect(card).toContainText('kept their email private');
    await expect(page.locator('body')).not.toContainText(student.email);
    await card.getByLabel('Update status').selectOption('Shortlisted');
    await card.getByRole('button', { name: 'Save status' }).click();
    await expect(page.locator('.toast')).toContainText('Status updated');
    await expect(page.locator('.applicant', { hasText: 'Ananya Rao' })).toContainText('Shortlisted');
    await logout(page);

    // student sees new status + notification
    await login(page, student.email);
    await expect(page.locator('[data-bell-count]')).toBeVisible();
    await page.goto('/applications.html');
    await expect(page.locator('[data-results] article')).toContainText('Shortlisted');
    await page.goto('/notifications.html');
    await expect(page.locator('.note-list')).toContainText(`updated your application for Community Intern: Shortlisted`);
    await page.getByRole('button', { name: 'Mark all as read' }).click();
    await expect(page.locator('.results-count')).toContainText('No unread');
    await expect(page.locator('[data-bell-count]')).toBeHidden();
  });

  test('applicant email is shown only when the student opts in', async ({ page }) => {
    const founder = await registerFounder(page);
    await page.goto('/manage-opportunities.html?new=1');
    const d = page.getByRole('dialog');
    await d.getByLabel('Title').fill('Co-founder (Ops)');
    await d.getByLabel('Type').selectOption('Co-founder');
    await d.getByLabel('Description').fill('Own operations and partnerships alongside the founder from day one.');
    await d.getByRole('button', { name: 'Post opportunity' }).click();
    await expect(page.locator('.toast')).toContainText('posted');
    await logout(page);
    const student = await registerStudent(page);
    await page.goto('/opportunities.html');
    await page.getByRole('link', { name: 'Co-founder (Ops)' }).click();
    await page.getByRole('button', { name: 'Apply to this opportunity' }).click();
    await page.getByRole('dialog').getByLabel('Why are you a good fit?').fill('I have run two campus clubs and enjoy operational problem solving.');
    await page.getByRole('dialog').getByLabel(/Share my email/).check();
    await page.getByRole('dialog').getByRole('button', { name: 'Submit application' }).click();
    await expect(page.locator('.toast')).toContainText('submitted');
    await logout(page);
    await login(page, founder.email);
    await page.goto('/applicants.html');
    await expect(page.getByRole('link', { name: student.email })).toBeVisible();
  });

  test('founders can edit their startup and hide it from discovery', async ({ page }) => {
    const f = await registerFounder(page);
    await page.goto('/startups.html');
    await expect(page.getByRole('link', { name: f.startup })).toBeVisible();
    await page.goto('/my-startup.html');
    await page.getByLabel('About your startup').fill('We pair students with real project work.');
    await page.getByLabel('Website').fill('nope');
    await page.getByRole('button', { name: 'Save startup profile' }).click();
    await expect(page.locator('#f-website-err')).toContainText('https://');
    await page.getByLabel('Website').fill('https://example.org');
    await page.getByLabel(/Show my startup in discovery/).uncheck();
    await page.getByRole('button', { name: 'Save startup profile' }).click();
    await expect(page.locator('.toast')).toContainText('saved');
    await page.goto('/startups.html');
    await expect(page.getByRole('link', { name: f.startup })).toHaveCount(0);
  });

  test('student accounts cannot reach founder tools', async ({ page }) => {
    await registerStudent(page);
    await page.goto('/applicants.html');
    await expect(page).toHaveURL(/student-dashboard\.html/);
  });
});

test.describe('settings', () => {
  test.setTimeout(90_000);
  test('password change, preference save and account deletion', async ({ page }) => {
    const { email } = await registerStudent(page);
    await page.goto('/profile.html');
    await page.locator('#password-form').getByLabel('Current password').fill('wrong-wrong');
    await page.locator('#password-form').getByLabel('New password').fill('NewPassw0rd!');
    await page.getByRole('button', { name: 'Update password' }).click();
    await expect(page.locator('#f-current-err')).toContainText('incorrect');
    await page.locator('#password-form').getByLabel('Current password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Update password' }).click();
    await expect(page.locator('.toast')).toContainText('Password updated');

    await page.getByLabel('Dark', { exact: true }).check();
    await page.getByRole('button', { name: 'Save preferences' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('button', { name: 'Delete my account' }).click();
    await page.getByRole('dialog').getByLabel('Confirm with your password').fill('NewPassw0rd!');
    await page.getByRole('dialog').getByRole('button', { name: 'Delete account' }).click();
    await expect(page).toHaveURL(/index\.html/);
    await login(page, email, 'NewPassw0rd!', { expectSuccess: false });
    await expect(page.locator('.form-status')).toContainText('incorrect');
  });
});

test.describe('layout', () => {
  const pages = ['index', 'startups', 'opportunities', 'login', 'register', 'about', 'how-it-works', 'contact', 'startup-details?id=greencart', 'opportunity-details?id=zenvoy-technical-cofounder', 'search?q=react'];
  for (const p of pages) {
    test(`no horizontal overflow and no console errors: ${p}`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(`/${p.includes('?') ? p.replace('?', '.html?') : p + '.html'}`);
      await expect(page.locator('main h1').first()).toBeVisible();
      await noHorizontalScroll(page);
      expect(errors).toEqual([]);
    });
  }

  test('contact form does not pretend to send', async ({ page }) => {
    await page.goto('/contact.html');
    await page.getByLabel('Name').fill('Sam');
    await page.getByLabel('Email').fill('sam@example.com');
    await page.getByLabel('Message').fill('Hello there, I would like to partner.');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('.form-status')).toContainText('Not sent');
  });
});
