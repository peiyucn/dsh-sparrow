import semver from 'semver'

const SUFFIX_SEPARATOR = '.'

export function matchesOfficialVersionLine(version, officialVersion) {
  if (typeof version !== 'string' || typeof officialVersion !== 'string') return false
  if (semver.valid(version) === null || semver.valid(officialVersion) === null) return false
  return version === officialVersion || version.startsWith(`${officialVersion}${SUFFIX_SEPARATOR}`)
}
