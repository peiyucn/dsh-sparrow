import assert from 'node:assert/strict'
import { test } from 'node:test'
import { matchesOfficialVersionLine } from '../scripts/version-line.mjs'

test('根版本与官方版本完全一致 应该 通过', () => {
  assert.equal(matchesOfficialVersionLine('0.4.1-alpha.2', '0.4.1-alpha.2'), true)
})

test('根版本在官方版本后追加自迭代尾段 应该 通过', () => {
  assert.equal(matchesOfficialVersionLine('0.4.0-rc.1.1', '0.4.0-rc.1'), true)
  assert.equal(matchesOfficialVersionLine('0.4.1-alpha.2.1', '0.4.1-alpha.2'), true)
})

test('根版本停留在旧官方版本线 应该 失败', () => {
  assert.equal(matchesOfficialVersionLine('0.4.0-rc.1', '0.4.1-alpha.2'), false)
})

test('官方版本号最后一位不能被松散前缀匹配', () => {
  assert.equal(matchesOfficialVersionLine('0.4.1-alpha.20', '0.4.1-alpha.2'), false)
})

test('非 semver 版本 应该 失败', () => {
  assert.equal(matchesOfficialVersionLine('not-a-version', '0.4.1-alpha.2'), false)
})
