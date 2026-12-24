
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { after, before, describe, it } from 'node:test'
import { ROUTES } from '../../../lib/constants.js'
import { DeskError } from '../../../lib/host/http.js'
import { NotebookHost } from '../../../lib/host/notebook/host.js'
import { NOTEBOOK_ROUTES } from '../../../lib/host/notebook/routes.js'
import { resolveWorkspaceRoot, workspaceRootOf, workspaceRootsOf } from '../../../lib/host/notebook/workspace-root.js'


function makeStore() {

  let record
  return {
    getNotebookConfig: () => undefined,
    ensureNoteFile: async ( input) => {
      record = { id: 'note_file_test', kind: 'note-file', schema: 1, createdAt: '', updatedAt: '', revision: 1, ...input }
      return record
    },
    getNoteFile: ( id) => (id === 'note_file_test' ? record : undefined),
  }
}

describe('批注：按工作区打开文件', () => {

  let root
  before(async () => {
    root = await mkdtemp(join(tmpdir(), 'desk-one-open-'))
    await writeFile(join(root, 'note.md'), '# hello\n', 'utf8')
    await mkdir(join(root, 'extra'), { recursive: true })
    await writeFile(join(root, 'extra', 'extra.md'), '# extra\n', 'utf8')
  })
  after(async () => { await rm(root, { recursive: true, force: true }) })

  it('openAt 用工作区根解析文件身份与正文', async () => {
    const host = new NotebookHost(makeStore())
    const { file, page } = await host.openAt(root, 'note.md')
    assert.equal(file.path, 'note.md')
    assert.equal(file.rootPath, root)
    assert.match(page.body, /hello/u)
  })

  it('openById 用记录里的根读回正文', async () => {
    const host = new NotebookHost(makeStore())
    await host.openAt(root, 'note.md')
    const { page } = await host.openById('note_file_test')
    assert.match(page.body, /hello/u)
  })

  it('openById 未知身份 404', async () => {
    const host = new NotebookHost(makeStore())
    await assert.rejects(
      () => host.openById('missing'),
      (error) => error instanceof DeskError && error.status === 404,
    )
  })

  it('openAt 拒绝跳出工作区的路径', async () => {
    const host = new NotebookHost(makeStore())
    await assert.rejects(
      () => host.openAt(root, '../outside.md'),
      (error) => error instanceof DeskError && error.code === 'BAD_BODY',
    )
  })

  it('workspaceRootOf 只信注册表：未知 id 404、空 id 400', () => {
    const environmentCalls: string[] = []
    const registry = {
      get: ( id) => (String(id) === 'ws-1' ? { defaultEnvironmentId: 'env-1', path: 'C:/legacy' } : undefined),
      environments: {
        mainDirectory: ( id) => {
          environmentCalls.push(String(id))
          return id === 'env-1' ? 'C:/ws' : ''
        },
      },
    }
    assert.equal(workspaceRootOf(registry, 'ws-1'), 'C:/ws')
    assert.deepEqual(environmentCalls, ['env-1'])
    assert.throws(() => workspaceRootOf(registry, 'missing'), (error) => error instanceof DeskError && error.status === 404)
    assert.throws(() => workspaceRootOf(registry, '   '), (error) => error instanceof DeskError && error.status === 400)
  })

  it('workspaceRootsOf 取默认环境的全部目录资源，旧注册表无 get 时回退主目录', () => {
    const registry = {
      get: (id) => (String(id) === 'ws-multi' ? { defaultEnvironmentId: 'env-multi' } : undefined),
      environments: {
        get: (id) => (String(id) === 'env-multi'
          ? { resources: [{ kind: 'dir', path: '/ws/main' }, { kind: 'dir', path: '/ws/shared' }, { kind: 'dir', path: '/ws/shared' }] }
          : undefined),
        mainDirectory: () => '/ws/main',
      },
    }
    assert.deepEqual(workspaceRootsOf(registry, 'ws-multi'), ['/ws/main', '/ws/shared'])
    assert.equal(workspaceRootOf(registry, 'ws-multi'), '/ws/main')
    assert.throws(() => workspaceRootsOf(registry, 'missing'), (error) => error instanceof DeskError && error.status === 404)

    const legacyCalls: string[] = []
    const legacy = {
      get: (id) => (String(id) === 'ws-legacy' ? { defaultEnvironmentId: 'env-legacy' } : undefined),
      environments: {
        mainDirectory: (id) => {
          legacyCalls.push(String(id))
          return 'C:/legacy-ws'
        },
      },
    }
    assert.deepEqual(workspaceRootsOf(legacy, 'ws-legacy'), ['C:/legacy-ws'])
    assert.deepEqual(legacyCalls, ['env-legacy'])
  })

  it('resolveWorkspaceRoot 校验所选目录属于该工作区，未指定则保持主目录', () => {
    const registry = {
      get: (id) => (String(id) === 'ws-multi' ? { defaultEnvironmentId: 'env-multi' } : undefined),
      environments: {
        get: () => ({ resources: [{ kind: 'dir', path: '/ws/main' }, { kind: 'dir', path: '/ws/shared' }] }),
        mainDirectory: () => '/ws/main',
      },
    }
    assert.equal(resolveWorkspaceRoot(registry, 'ws-multi'), '/ws/main')
    assert.equal(resolveWorkspaceRoot(registry, 'ws-multi', ''), '/ws/main')
    assert.equal(resolveWorkspaceRoot(registry, 'ws-multi', '/ws/shared'), '/ws/shared')
    assert.equal(resolveWorkspaceRoot(registry, 'ws-multi', '/ws/shared/'), '/ws/shared')
    assert.throws(
      () => resolveWorkspaceRoot(registry, 'ws-multi', '/ws/other'),
      (error) => error instanceof DeskError && error.code === 'BAD_BODY' && error.status === 400,
    )
    assert.throws(
      () => resolveWorkspaceRoot(registry, 'missing', '/ws/main'),
      (error) => error instanceof DeskError && error.code === 'UNKNOWN_WORKSPACE' && error.status === 404,
    )
  })

  it('resolveWorkspaceRoot 在 Windows 盘符路径上按大小写折叠与反斜杠归一校验', () => {
    const registry = {
      get: (id) => (String(id) === 'ws-win' ? { defaultEnvironmentId: 'env-win' } : undefined),
      environments: {
        get: () => ({ resources: [{ kind: 'dir', path: 'C:\\Repo\\Main' }, { kind: 'dir', path: 'C:\\Repo\\Extra' }] }),
        mainDirectory: () => 'C:\\Repo\\Main',
      },
    }
    assert.equal(resolveWorkspaceRoot(registry, 'ws-win', 'c:/REPO/extra/'), 'C:\\Repo\\Extra')
    assert.throws(
      () => resolveWorkspaceRoot(registry, 'ws-win', 'D:/Repo/Extra'),
      (error) => error instanceof DeskError && error.code === 'BAD_BODY',
    )
  })

  it('open 路由接受同一工作区默认环境的副目录 rootPath，未指定仍打开主目录并拒绝不属于工作区的根', async () => {
    const entry = NOTEBOOK_ROUTES.find(route => route.path === ROUTES.notebookOpen)
    assert.ok(entry !== undefined)
    const registry = {
      get: (id) => (String(id) === 'ws-multi' ? { defaultEnvironmentId: 'env-multi' } : undefined),
      environments: {
        get: (id) => (String(id) === 'env-multi'
          ? { resources: [{ kind: 'dir', path: root }, { kind: 'dir', path: join(root, 'extra') }] }
          : undefined),
        mainDirectory: () => root,
      },
    }
    const callOpen = async (body: unknown) => {
      const host = new NotebookHost(makeStore())
      const route = { ctx: { workspaceRegistry: registry }, notebook: host, store: makeStore() }
      const req = Readable.from([Buffer.from(JSON.stringify(body), 'utf8')])
      let status = 0
      let text = ''
      const res = {
        headersSent: false,
        setHeader: () => {},
        end: (chunk?: string) => { text += chunk ?? '' },
      }
      Object.defineProperty(res, 'statusCode', { get: () => status, set: (value: number) => { status = value } })
      await entry.handle(route as never, req as never, res as never)
      return { status, body: JSON.parse(text) }
    }

    const main = await callOpen({ workspaceId: 'ws-multi', path: 'note.md' })
    assert.equal(main.status, 200)
    assert.equal(main.body.file.rootPath, root)
    assert.match(main.body.page.body, /hello/u)

    const extraRoot = join(root, 'extra')
    const extra = await callOpen({ workspaceId: 'ws-multi', path: 'extra.md', rootPath: extraRoot })
    assert.equal(extra.status, 200)
    assert.equal(extra.body.file.rootPath, extraRoot)
    assert.equal(extra.body.file.path, 'extra.md')
    assert.match(extra.body.page.body, /extra/u)

    await assert.rejects(
      () => callOpen({ workspaceId: 'ws-multi', path: 'extra.md', rootPath: join(root, 'outside') }),
      (error) => error instanceof DeskError && error.code === 'BAD_BODY',
    )
    await assert.rejects(
      () => callOpen({ workspaceId: 'ws-multi', path: 'extra.md', rootPath: { path: extraRoot } }),
      (error) => error instanceof DeskError && error.code === 'BAD_BODY',
    )
  })
})
