import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { scanLibrary } from '../../../lib/host/notebook/scan.js'


describe('笔记扫描文件修改时间', () => {
  it('返回与文件系统一致的修改时间，路径保持相对与后缀', async () => {
    const root = await mkdtemp(join(tmpdir(), 'desk-one-scan-'))
    try {
      await mkdir(join(root, 'Work'))
      const file = join(root, 'Work', 'sample.txt')
      await writeFile(file, 'plain text\n', 'utf8')
      const info = await stat(file)
      const entries = await scanLibrary(root, Date.now() + 5_000)
      assert.equal(entries.length, 1)
      const entry = entries[0]
      assert.equal(entry?.path, 'Work/sample.txt')
      assert.equal(entry?.mtime, info.mtime.toISOString())
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
