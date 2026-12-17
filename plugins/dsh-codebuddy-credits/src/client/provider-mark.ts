import { PROVIDER_ID } from '../constants.js'

export function showsProviderMark(providerId: string, placement: 'trigger' | 'menu' | 'option'): boolean {
  return providerId === PROVIDER_ID && placement === 'trigger'
}
