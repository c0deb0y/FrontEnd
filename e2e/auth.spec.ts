import { test, expect } from '@playwright/test'
import { signIn } from './support/auth'
import { apiBaseURL } from './support/settings'

test('guards deep links and reports invalid credentials', async ({ page }) => {
  await page.goto('/students/new')
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible()
  await page.getByLabel('Username', { exact: true }).fill('admin')
  await page.getByLabel('Password', { exact: true }).fill('wrong')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Invalid username or password.')
  await expect(page.getByLabel('Password', { exact: true })).toHaveValue('')
})

test('keeps the token only in memory and signs out on reload', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'Add Student', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Courses', exact: true })).toBeEnabled()
  const storage = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage }, cookies: document.cookie }))
  expect(storage).toEqual({ local: {}, session: {}, cookies: '' })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible()
})

test('sign out clears the session', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible()
})

test('a 401 response returns to sign in', async ({ page }) => {
  await signIn(page)
  await page.route(`${apiBaseURL}/courses`, route => route.fulfill({ status: 401 }))
  await page.getByRole('link', { name: 'Add Student', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible()
})

test('plain users can read courses but cannot create students', async ({ page }) => {
  await signIn(page, 'user', 'UserTest!2026')
  const response = page.waitForResponse(`${apiBaseURL}/courses`)
  await page.getByRole('link', { name: 'Add Student', exact: true }).click()
  expect((await response).status()).toBe(200)
  await expect(page.getByRole('combobox', { name: 'Courses', exact: true })).toBeEnabled()
  await page.getByLabel('First name', { exact: true }).fill('ReadOnly')
  await page.getByLabel('Last name', { exact: true }).fill('User')
  await page.getByLabel('Department', { exact: true }).fill('Computing')
  await page.getByLabel('Date of birth', { exact: true }).fill('10/12/2000')
  await page.getByLabel('Date of birth', { exact: true }).press('Tab')
  const creation = page.waitForResponse(response => response.url() === `${apiBaseURL}/students` && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  expect((await creation).status()).toBe(403)
  await expect(page.getByText('Failed to add student', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sign out', exact: true })).toBeVisible()
})
