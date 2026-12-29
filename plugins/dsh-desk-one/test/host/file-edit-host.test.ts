
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { FileEditHost } from '../../lib/host/file-edit.js'

function failWith(code: string): Error {
  return Object.assign(new Error(`fs ${code}`), { code })
}

function makeHost(options: {
  readonly bytes?: Uint8Array
  readonly mode?: string
  readonly writeError?: Error
  readonly readError?: Error
  readonly missing?: boolean
} = {}) {
  const bytes = options.bytes ?? new TextEncoder().encode('hello')
  const policy = { mode: options.mode ?? 'workspace-write', workspaceRoot: '/ws' }
  const calls: {
    resolved: Array<{ path: string; opts: unknown }>
    writes: unknown[][]
    stats: unknown[]
  } = { resolved: [], writes: [], stats: [] }
  const fs = {
    resolve: async (path: string, opts: unknown) => {
      calls.resolved.push({ path, opts })
      return { path }
    },
    processPath: (target: { path: string }) => target.path,
    stat: async (target: unknown) => {
      calls.stats.push(target)
      if (options.missing === true) return undefined
      return { type: 'file', version: 'v1', size: bytes.length }
    },
    readBytes: async () => {
      if (options.readError !== undefined) throw options.readError
      return bytes
    },
    writeText: async (...args: unknown[]) => {
      calls.writes.push(args)
      if (options.writeError !== undefined) throw options.writeError
      return { version: 'v2' }
    },
  }
  const session = { id: 's1', header: { cwd: '/header' } }
  const ctx = {
    get: (name: string) => name === 'fs'
      ? fs
      : name === 'sandboxPolicy'
        ? { resolve: (request: { session: unknown }) => {
            assert.equal(request.session, session)
            return policy
          } }
        : name === 'workingDirectory'
          ? { get: (request: { id?: string }) => request.id === 's1' ? '/ws' : undefined }
          : undefined,
    sessions: { get: (id: string) => id === 's1' ? session : undefined },
  }
  return { host: new FileEditHost(ctx as never), calls, policy }
}

describe('文件编辑宿主服务', () => {
  it('按会话工作目录解析文件，读取时还原 BOM 与换行并返回版本 token', async () => {
    const bytes = new TextEncoder().encode('\uFEFFa\r\nb\r\n')
    const { host, calls } = makeHost({ bytes })
    const result = await host.read({ sessionId: 's1', path: 'notes/a.md' })
    assert.equal(result.absolutePath, 'notes/a.md')
    assert.equal(result.version, 'v1')
    assert.equal(result.text, 'a\nb\n')
    assert.equal(result.newline, 'crlf')
    assert.equal(result.bom, true)
    assert.equal(result.readOnly, false)
    assert.deepEqual(calls.resolved[0], { path: 'notes/a.md', opts: { cwd: '/ws' } })
  })

  it('只读会话返回 readOnly 标记，写入被拒且不调用文件系统', async () => {
    const { host, calls } = makeHost({ mode: 'read-only' })
    const result = await host.read({ sessionId: 's1', path: '/ws/a.md' })
    assert.equal(result.readOnly, true)
    await assert.rejects(
      host.write({
        sessionId: 's1', path: '/ws/a.md', text: 'x', expectedVersion: 'v1', newline: 'lf', bom: false,
      }),
      (error: { code?: string; status?: number }) => error.code === 'FILE_EDIT_DENIED' && error.status === 403,
    )
    assert.equal(calls.writes.length, 0)
  })

  it('写入按目标换行与 BOM 编码，并携带版本守卫和会话沙箱策略', async () => {
    const { host, calls, policy } = makeHost()
    const result = await host.write({
      sessionId: 's1',
      path: '/ws/a.md',
      text: 'x\ny\n',
      expectedVersion: 'v1',
      newline: 'crlf',
      bom: true,
    })
    assert.deepEqual(result, { absolutePath: '/ws/a.md', version: 'v2' })
    assert.equal(calls.writes.length, 1)
    const [target, content, options, signal, sandboxPolicy] = calls.writes[0]
    assert.deepEqual(target, { path: '/ws/a.md' })
    assert.equal(content, '\uFEFFx\r\ny\r\n')
    assert.deepEqual(options, {
      createMode: 0o644,
      expected: { kind: 'replaceIfVersion', version: 'v1' },
    })
    assert.equal(signal, undefined)
    assert.equal(sandboxPolicy, policy)
  })

  it('版本冲突映射为 409，非法编码与非文本内容拒绝读取', async () => {
    const stale = makeHost({ writeError: failWith('FS_STALE_VERSION') })
    await assert.rejects(
      stale.host.write({
        sessionId: 's1', path: '/ws/a.md', text: 'x', expectedVersion: 'v1', newline: 'lf', bom: false,
      }),
      (error: { code?: string; status?: number }) => error.code === 'FILE_EDIT_CONFLICT' && error.status === 409,
    )
    const binary = makeHost({ bytes: new Uint8Array([0xff, 0xff]) })
    await assert.rejects(
      binary.host.read({ sessionId: 's1', path: '/ws/a.md' }),
      (error: { code?: string; status?: number }) => error.code === 'FILE_EDIT_NOT_TEXT' && error.status === 400,
    )
    const unsupported = makeHost()
    await assert.rejects(
      unsupported.host.read({ sessionId: 's1', path: '/ws/a.json' }),
      (error: { code?: string; status?: number }) => error.code === 'FILE_EDIT_UNSUPPORTED' && error.status === 400,
    )
  })

  it('未知会话与缺失文件分别返回可识别的错误', async () => {
    const { host } = makeHost()
    await assert.rejects(
      host.read({ sessionId: 'missing', path: '/ws/a.md' }),
      (error: { code?: string }) => error.code === 'UNKNOWN_SESSION',
    )
    const missing = makeHost({ missing: true })
    await assert.rejects(
      missing.host.read({ sessionId: 's1', path: '/ws/a.md' }),
      (error: { code?: string; status?: number }) => error.code === 'FILE_EDIT_NOT_FOUND' && error.status === 404,
    )
  })
})
