import type { Page } from '@playwright/test'
import { test, expect } from './support/fixtures'
import { apiBaseURL } from './support/settings'
import type { Course } from '../src/api/courses'
import { signIn } from './support/auth'

type StudentResponse = {
  id: string
  firstName: string
  lastName: string
  department: string
  dateOfBirth: string
  courses: Course[]
}

test.beforeEach(async ({ page }) => { await signIn(page) })

async function openForm(page: Page) {
  await page.getByRole('link', { name: 'Add Student', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Courses', exact: true })).toBeEnabled()
}

async function fillStudent(page: Page, firstName: string) {
  await page.getByLabel('First name', { exact: true }).fill(firstName)
  await page.getByLabel('Last name', { exact: true }).fill('Lovelace')
  await page.getByLabel('Department', { exact: true }).fill('Computing')
  await page.getByLabel('Date of birth', { exact: true }).fill('10/12/2000')
  await page.getByLabel('Date of birth', { exact: true }).press('Tab')
}

async function selectCourses(page: Page, courses: Course[]) {
  await page.getByRole('combobox', { name: 'Courses', exact: true }).press('Space')
  for (const course of courses) {
    await page.getByRole('option', { name: course.name, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(page.getByRole('listbox')).toBeHidden()
}

test('opens the student form from the menu and cancels back to the welcome page', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Welcome', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Add Student', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Add Student', exact: true })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Courses', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'Welcome', exact: true })).toBeVisible()
})

test('loads real courses and allows filtering, multiple selections, and deselection', async ({ page, testData }) => {
  await openForm(page)
  const dropdown = page.getByRole('combobox', { name: 'Courses', exact: true })
  await dropdown.press('Space')
  const filter = page.getByRole('searchbox')
  await filter.fill(testData.courses[0].name)
  await expect(page.getByRole('option')).toHaveCount(1)
  await page.getByRole('option', { name: testData.courses[0].name, exact: true }).click()
  await filter.fill(testData.courses[1].name)
  await page.getByRole('option', { name: testData.courses[1].name, exact: true }).click()
  await expect(dropdown).toHaveValue(`${testData.courses[0].name}, ${testData.courses[1].name}`)
  await page.getByRole('option', { name: testData.courses[1].name, exact: true }).click()
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(dropdown).toHaveValue(testData.courses[0].name)
})

test('submits selected course IDs and a date-only birth date and persists the student', async ({ page, request, testData }) => {
  await openForm(page)
  await fillStudent(page, `${testData.prefix}-Ada`)
  await selectCourses(page, testData.courses)
  const responsePromise = page.waitForResponse(response => response.url() === `${apiBaseURL}/students` && response.request().method() === 'POST')

  await page.getByRole('button', { name: 'OK', exact: true }).click()
  const response = await responsePromise

  expect(response.status()).toBe(201)
  expect(response.request().postDataJSON()).toEqual({
    firstName: `${testData.prefix}-Ada`,
    lastName: 'Lovelace',
    department: 'Computing',
    dateOfBirth: '2000-12-10',
    courseIds: testData.courses.map(course => course.id),
  })
  const student = await response.json() as StudentResponse
  expect(student.id).toMatch(/^[0-9a-f-]{36}$/)
  expect(response.request().headers().authorization).toMatch(/^Bearer /)
  const savedResponse = await request.get(`${apiBaseURL}/students/${student.id}`)
  expect(savedResponse.ok()).toBeTruthy()
  const saved = await savedResponse.json() as StudentResponse
  expect(saved.firstName).toBe(`${testData.prefix}-Ada`)
  expect(saved.dateOfBirth).toBe('2000-12-10')
  expect(saved.courses.map(course => course.id).sort()).toEqual(testData.courses.map(course => course.id).sort())
})

test('can save a student without subscribing to courses', async ({ page, request, testData }) => {
  await openForm(page)
  await fillStudent(page, `${testData.prefix}-NoCourses`)
  const responsePromise = page.waitForResponse(response => response.url() === `${apiBaseURL}/students` && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  const response = await responsePromise

  expect(response.status()).toBe(201)
  expect(response.request().postDataJSON().courseIds).toEqual([])
  const student = await response.json() as StudentResponse
  const saved = await (await request.get(`${apiBaseURL}/students/${student.id}`)).json() as StudentResponse
  expect(saved.courses).toEqual([])
})

test('shows the real backend validation error and lets the user retry', async ({ page, request, testData }) => {
  await openForm(page)
  await page.getByLabel('First name', { exact: true }).fill(`${testData.prefix}-Invalid`)
  const responsePromise = page.waitForResponse(response => response.url() === `${apiBaseURL}/students` && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'OK', exact: true }).click()

  expect((await responsePromise).status()).toBe(400)
  await expect(page.getByText('Failed to add student', { exact: true })).toBeVisible()
  await expect(page.getByText('The server returned HTTP 400. Please try again.', { exact: true })).toBeVisible()
  await expect(page.getByLabel('First name', { exact: true })).toHaveValue(`${testData.prefix}-Invalid`)
  await expect(page.getByRole('button', { name: 'OK', exact: true })).toBeEnabled({ timeout: 10_000 })
  const students = await (await request.get(`${apiBaseURL}/students`)).json() as StudentResponse[]
  expect(students.filter(student => student.firstName.startsWith(testData.prefix))).toEqual([])
})

test('recovers course loading after the browser goes offline', async ({ page, context, testData }) => {
  await context.setOffline(true)
  await page.getByRole('link', { name: 'Add Student', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Retry', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'OK', exact: true })).toBeDisabled()

  await context.setOffline(false)
  await page.getByRole('button', { name: 'Retry', exact: true }).click()

  await expect(page.getByRole('combobox', { name: 'Courses', exact: true })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'OK', exact: true })).toBeEnabled()
  await page.getByRole('combobox', { name: 'Courses', exact: true }).press('Space')
  await expect(page.getByRole('option', { name: testData.courses[0].name, exact: true })).toBeVisible()
})

test('guards against duplicate submission while saving', async ({ page, request, testData }) => {
  await openForm(page)
  await fillStudent(page, `${testData.prefix}-Once`)
  const responsePromise = page.waitForResponse(response => response.url() === `${apiBaseURL}/students` && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  expect((await responsePromise).status()).toBe(201)
  await expect(page.getByRole('button', { name: 'OK', exact: true })).toBeDisabled()
  await page.getByLabel('Last name', { exact: true }).press('Enter')

  const students = await (await request.get(`${apiBaseURL}/students`)).json() as StudentResponse[]
  expect(students.filter(student => student.firstName === `${testData.prefix}-Once`)).toHaveLength(1)
  await expect(page.getByRole('button', { name: 'OK', exact: true })).toBeEnabled({ timeout: 10_000 })
})

test('keeps the form and long selected course labels usable on a narrow screen', async ({ page, testData }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openForm(page)
  await selectCourses(page, testData.courses)
  await expect(page.getByRole('combobox', { name: 'Courses', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
})
