import { useState, type FormEvent } from 'react'
import { Button, Card, Container, Field, SiteHeader } from '../ui'
import { checkCredentials } from './auth'

export const LoginScreen = ({ onSignIn }: { onSignIn: (name: string) => void }) => {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const user = checkCredentials(name, password)
    if (!user) return setError('Incorrect user name or password.')
    setError(null)
    onSignIn(user)
  }

  return (
    <>
      <SiteHeader title="Workspace planning tool" nav={null} />
      <main>
        <Container>
          <form onSubmit={submit} className="mx-auto mt-16 max-w-[380px]" aria-label="Sign in">
            <Card title="Sign in" className="space-y-4">
              <Field
                label="User name"
                autoComplete="username"
                autoFocus
                value={name}
                onChange={(e) => { setName(e.target.value); setError(null) }}
              />
              <Field
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(null) }}
              />
              {error && <p role="alert" className="text-ui font-semibold text-[#a84a00]">{error}</p>}
              <Button type="submit" variant="yellow" className="w-full">Sign in</Button>
            </Card>
          </form>
        </Container>
      </main>
    </>
  )
}
