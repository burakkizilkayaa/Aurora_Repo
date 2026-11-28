import { useEffect, useState } from 'react'
import { initialServices, type ServicesState } from '../model/services'

const STORAGE_KEY = 'aurora-services'

const isServices = (value: unknown): value is ServicesState => {
  if (typeof value !== 'object' || value === null) return false
  return (['desk', 'event'] as const).every((id) => {
    const service: unknown = Reflect.get(value, id)
    if (typeof service !== 'object' || service === null) return false
    const available: unknown = Reflect.get(service, 'available')
    return (
      typeof Reflect.get(service, 'label') === 'string' &&
      Array.isArray(available) && available.length === 12 && available.every((flag) => typeof flag === 'boolean') &&
      typeof Reflect.get(service, 'defaults') === 'object' &&
      typeof Reflect.get(service, 'overrides') === 'object'
    )
  })
}

const load = (): ServicesState => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (isServices(parsed)) return parsed
  } catch {
    // storage blocked or corrupt: fall back to the starting configuration from the brief
  }
  return initialServices()
}

/** Part 1 state kept in the app so it survives tab changes, and in localStorage so it survives a reload. */
export const useServicesState = () => {
  const [services, setServices] = useState<ServicesState>(load)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(services))
    } catch {
      // storage blocked: the app keeps working in memory
    }
  }, [services])

  return [services, setServices] as const
}
