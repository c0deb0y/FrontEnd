import { execFile } from 'node:child_process'
import { resolve } from 'node:path'
import { promisify } from 'node:util'

const execute = promisify(execFile)
const project = resolve(import.meta.dirname, 'DatabaseFixture/DatabaseFixture.csproj')
const apiDirectory = resolve(import.meta.dirname, '../../../BE/StudentServices.Api')

export async function prepareDatabaseFixture() {
  await execute('dotnet', ['build', project, '--verbosity', 'quiet'], { timeout: 120_000 })
  await databaseCommand('check')
}

export async function databaseCommand(command: 'check' | 'seed' | 'cleanup', testId?: string) {
  const args = ['run', '--project', project, '--no-build', '--', apiDirectory, command]
  if (testId) args.push(testId)
  const { stdout } = await execute('dotnet', args, { timeout: 30_000 })
  return stdout.trim()
}
