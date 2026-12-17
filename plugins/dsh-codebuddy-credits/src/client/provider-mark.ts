import { PROVIDER_ID } from '../constants.js'

export function showsProviderMark(providerId: string): boolean {
  return providerId === PROVIDER_ID
}
