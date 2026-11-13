import { useState, type FormEvent } from 'react'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { InputText } from 'primereact/inputtext'
import { login } from '../api/auth'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      await login(username.trim(), password)
    } catch (failure) {
      setPassword('')
      setError(failure instanceof TypeError
        ? 'Unable to reach the server. Please try again.'
        : failure instanceof Error ? failure.message : 'Sign in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <Card className="login-card">
        <div className="app-brand">
          <i className="pi pi-graduation-cap" aria-hidden="true" />
          <span>Student Services</span>
        </div>
        <h1>Sign in</h1>
        <p>Enter your username and password to continue.</p>
        <form className="login-form" onSubmit={submit}>
          <label htmlFor="username">Username</label>
          <InputText id="username" name="username" autoComplete="username" required maxLength={100}
            value={username} onChange={event => setUsername(event.target.value)} disabled={submitting} />
          <label htmlFor="password">Password</label>
          <InputText id="password" name="password" type="password" autoComplete="current-password" required maxLength={1024}
            value={password} onChange={event => setPassword(event.target.value)} disabled={submitting} />
          {error && <p className="login-error" role="alert">{error}</p>}
          <Button type="submit" label="Sign in" loading={submitting} disabled={submitting} />
        </form>
      </Card>
    </main>
  )
}
