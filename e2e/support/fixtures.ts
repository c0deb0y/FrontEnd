import { randomUUID } from 'node:crypto'
import { test as base, expect } from '@playwright/test'
import { databaseCommand } from './database'
import type { Course } from '../../src/api/courses'

type TestData = { prefix: string; courses: Course[] }

export const test = base.extend<{ testData: TestData }>({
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
