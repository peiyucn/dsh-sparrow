import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../scripts/tag-notes.mjs', import.meta.url))
const PLUGIN = 'dsh-theme-tone'
const VERSION = '1.2.3-rc.1'

function makeRepo(changelogs: { en?: string; zh?: string }): string {
  const root = mkdtempSync(join(tmpdir(), 'dsh-tag-notes-'))
  const pluginDir = join(root, 'plugins', PLUGIN)
  mkdirSync(pluginDir, { recursive: true })
  if (changelogs.en !== undefined) writeFileSync(join(pluginDir, 'CHANGELOG.md'), changelogs.en, 'utf8')
  if (changelogs.zh !== undefined) writeFileSync(join(pluginDir, 'CHANGELOG.zh-CN.md'), changelogs.zh, 'utf8')
  return root
}

function run(root: string) {
  return spawnSync(process.execPath, [SCRIPT, PLUGIN, VERSION], { cwd: root, encoding: 'utf8' })
}

test('tag-notes 双语条目齐全 应该 输出英文和中文正文', () => {
  const root = makeRepo({
    en: '# Changelog\n\n## [1.2.3-rc.1] - 2026-01-01\n\n### Improved\n\n- en fixture\n\n## [1.2.3-rc.0] - 2025-12-01\n\n- old en\n',
    zh: '# 更新日志\n\n## [1.2.3-rc.1] - 2026-01-01\n\n### 体验优化\n\n- zh fixture\n\n## [1.2.3-rc.0] - 2025-12-01\n\n- old zh\n',
  })
  try {
    const result = run(root)
    assert.equal(result.status, 0)
    assert.equal(result.stderr, '')
    assert.equal(result.stdout, '### English\n\n### Improved\n\n- en fixture\n\n### 中文\n\n### 体验优化\n\n- zh fixture\n')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('tag-notes 英文缺当前版本 应该 失败', () => {
  const root = makeRepo({
    en: '# Changelog\n\n## [1.2.3-rc.0] - 2025-12-01\n\n- old en\n',
    zh: '# 更新日志\n\n## [1.2.3-rc.1] - 2026-01-01\n\n### 体验优化\n\n- zh fixture\n',
  })
  try {
    const result = run(root)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /CHANGELOG\.md/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('tag-notes 中文缺当前版本 应该 失败', () => {
  const root = makeRepo({
    en: '# Changelog\n\n## [1.2.3-rc.1] - 2026-01-01\n\n### Improved\n\n- en fixture\n',
    zh: '# 更新日志\n\n## [1.2.3-rc.0] - 2025-12-01\n\n- old zh\n',
  })
  try {
    const result = run(root)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /CHANGELOG\.zh-CN\.md/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
