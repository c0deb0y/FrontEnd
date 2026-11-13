import { randomUUID } from 'node:crypto'
import { test as base, expect } from '@playwright/test'
import { databaseCommand } from './database'
import { apiBaseURL } from './settings'
import type { Course } from '../../src/api/courses'

type TestData = { prefix: string; courses: Course[] }

export const test = base.extend<{ testData: TestData }>({
  request: async ({ playwright }, runFixture) => {
    const request = await playwright.request.newContext()
    const response = await request.post(`${apiBaseURL}/auth/login`, {
      data: { username: 'admin', password: 'AdminTest!2026' },
    })
    expect(response.ok()).toBeTruthy()
    const { accessToken } = await response.json() as { accessToken: string }
    const authenticated = await playwright.request.newContext({
      extraHTTPHeaders: { Authorization: `Bearer ${accessToken}` },
    })
    await request.dispose()
    await runFixture(authenticated)
    await authenticated.dispose()
  },
  testData: async ({ page }, runTest) => {
    const testId = randomUUID().replaceAll('-', '')
    try {
      const data = JSON.parse(await databaseCommand('seed', testId)) as TestData
      await runTest(data)
    } finally {
      await page.close()
      await databaseCommand('cleanup', testId)
    }
  },
})

export { expect }
