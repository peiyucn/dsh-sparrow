import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, it } from 'node:test'
import { DomainError } from '@deepseek-ai/dsh-storage-domain'
import { NotebookHost } from '../../../lib/host/notebook/host.js'
import { DeskStore } from '../../../lib/host/store.js'


function memoryDomain() {
  const tables = new Map<string, Map<string, unknown>>()
  const table = (name: string) => {
    let records = tables.get(name)
    if (records === undefined) {
      records = new Map()
      tables.set(name, records)
    }
    const store = records
    return {
      get: (key: string) => store.get(key),
      entries: () => [...store.entries()][Symbol.iterator](),
      keys: () => [...store.keys()][Symbol.iterator](),
      get size() { return store.size },
      put: async (key: string, value: unknown) => { store.set(key, value) },
      delete: async (key: string) => store.delete(key),
      update: async (key: string, transform: (value: unknown) => unknown) => {
        await Promise.resolve()
        if (!store.has(key)) throw new DomainError('missing-key', `no record '${key}'`)
        const next = transform(store.get(key))
        store.set(key, next)
        return next
      },
    }
  }
  return { name: 'desk_one', table, close: async () => {} }
}


async function openStore(): Promise<DeskStore> {
  return await DeskStore.open({
    logger: { warn: () => {}, info: () => {} },
    storageDomain: { open: async () => memoryDomain() },
  } as never)
}


function draft(id: string) {
  return { id, quote: '原文', text: '批注', createdAt: '2026-01-01T00:00:00.000Z' }
}


describe('批注：笔记库根是工作区子目录', () => {
  let workspaceRoot: string
  let notebookRoot: string

  before(async () => {
    workspaceRoot = await mkdtemp(join(tmpdir(), 'desk-one-subdir-'))
    notebookRoot = join(workspaceRoot, 'notes')
    await mkdir(notebookRoot)
    await writeFile(join(notebookRoot, 'guide.md'), '# 指南\n\n正文\n', 'utf8')
  })

  after(async () => { await rm(workspaceRoot, { recursive: true, force: true }) })

  it('从笔记列表打开后再从工作区根进入审阅，仍复用文件身份且保存的草稿计入列表', async () => {
    const store = await openStore()
    await store.saveNotebookRoot(notebookRoot)
    const host = new NotebookHost(store)
    const { file: listed } = await host.ensureFile('guide.md')
    const { file: reviewed } = await host.openAt(workspaceRoot, 'notes/guide.md')

    assert.equal(reviewed.id, listed.id, '同一份实体文件只能有一个文件身份')
    await store.saveNoteDraft({
      rootPath: reviewed.rootPath, path: reviewed.path, fileId: reviewed.id, drafts: [draft('listed-first')],
    })
    const state = await host.state()
    assert.equal(state.draftCount, 1)
    assert.deepEqual(state.drafts.map(item => item.fileId), [listed.id])
    assert.equal(state.drafts[0]?.path, 'guide.md')
  })

  it('先从工作区根进入审阅再回到笔记列表，也得到同一文件身份与可统计的草稿', async () => {
    const store = await openStore()
    await store.saveNotebookRoot(notebookRoot)
    const host = new NotebookHost(store)
    const { file: reviewed } = await host.openAt(workspaceRoot, 'notes/guide.md')
    const { file: listed } = await host.ensureFile('guide.md')

    assert.equal(listed.id, reviewed.id, '同一份实体文件只能有一个文件身份')
    await store.saveNoteDraft({
      rootPath: listed.rootPath, path: listed.path, fileId: listed.id, drafts: [draft('review-first')],
    })
    const state = await host.state()
    assert.equal(state.draftCount, 1)
    assert.deepEqual(state.drafts.map(item => item.fileId), [listed.id])
    assert.equal(state.drafts[0]?.path, 'guide.md')
  })
})
