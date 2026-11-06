import { prepareDatabaseFixture } from './database'

export default async function globalSetup() {
  await prepareDatabaseFixture()
}
