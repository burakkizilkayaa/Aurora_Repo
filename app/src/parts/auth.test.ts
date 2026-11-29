import { describe, expect, it } from 'vitest'
import { checkCredentials, readSession } from './auth'

describe('checkCredentials', () => {
  it('accepts the demo user', () => {
    expect(checkCredentials('Burak', '123')).toBe('Burak')
  })

  it('ignores case and surrounding spaces in the user name, but not in the password', () => {
    expect(checkCredentials('  burak ', '123')).toBe('Burak')
    expect(checkCredentials('Burak', '123 ')).toBeNull()
  })

  it('rejects a wrong password, a wrong user name and empty input', () => {
    expect(checkCredentials('Burak', '1234')).toBeNull()
    expect(checkCredentials('Someone', '123')).toBeNull()
    expect(checkCredentials('', '')).toBeNull()
  })
})

describe('readSession', () => {
  it('opens signed in as Burak by default', () => {
    expect(readSession()).toBe('Burak')
  })
})
