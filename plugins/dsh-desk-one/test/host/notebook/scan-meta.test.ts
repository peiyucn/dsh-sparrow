import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { scanLibrary } from '../../../lib/host/notebook/scan.js'


describe('笔记扫描文件时间', () => {
  it('返回修改时间与文件系统创建时间（可用时），路径保持相对与后缀', async () => {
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
      assert.ok(entry?.mtime !== undefined && Number.isFinite(Date.parse(entry.mtime)))
      if (info.birthtimeMs > 0) {
        assert.equal(entry?.createdAt, info.birthtime.toISOString())
      } else {
        assert.equal(entry?.createdAt, undefined)
      }
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
