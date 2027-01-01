
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { join, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { archivedIdsToRemove, createHeaderFactsStore, labelFromSubagentIdentity } from '../../../lib/host/sessions/archive.js'
import { FOLDED_LABEL_CACHE_MAX_ENTRIES } from '../../../lib/host/sessions/constants.js'
import {
  addedSummaryFor, alignChildArchives, archiveRestoredSession, sweepGhostArchivedIds, unarchiveArchivedIds, workspaceIndexFor,
} from '../../../lib/host/sessions/archive-set.js'
import { sessionDirectoryFor, sessionDirectoryFromFacts } from '../../../lib/host/sessions/session-files.js'
import { subagentLabel, titlesFor } from '../../../lib/host/sessions/titles.js'
import { resolveTrashDir } from '../../../lib/host/sessions/trash.js'
import { cachedSnapshotOf, canWriteProjectionCache, seedColdProjections } from '../../../lib/host/sessions/projection.js'



const win = sep === '\\'
const root = win ? 'C:\\backups' : '/tmp/backups'
const evilId = win ? 'C:\\evil\\outside' : '/evil/outside'
const sessionPath = win ? 'C:\\dsh\\sessions\\session-1\\session.jsonl' : '/dsh/sessions/session-1/session.jsonl'
const sessionDir = win ? 'C:\\dsh\\sessions\\session-1' : '/dsh/sessions/session-1'
const rootLevelSession = win ? 'C:\\session.jsonl' : '/session.jsonl'

type TitlesCtxSpec = {
  readTitleSnapshots: (ids: unknown[]) => Promise<unknown[]>
  cacheRow?: unknown
}

type LabelCtxSpec = {
  live?: unknown
  cacheRow?: unknown
  cacheThrows?: boolean
  cacheSignature?: 'rc2' | 'legacy'
  observe?: unknown
  observeThrows?: boolean
}

describe('archive-manage host 纯逻辑', () => {
  describe('resolveTrashDir', () => {
    it('合法回收站 id 应该 解析到 trashRoot 下', () => {
      const dir = resolveTrashDir(root, 'abc-123')
      assert.equal(dir, resolve(root, 'abc-123'))
    })

    it('绝对路径风格的回收站 id 应该 被消毒后仍落在 trashRoot 下', () => {
      const dir = resolveTrashDir(root, evilId)
      const prefix = resolve(root)
      assert.ok(dir === prefix || dir.startsWith(`${prefix}${sep}`))
      assert.ok(!dir.startsWith(win ? 'C:\\evil' : '/evil'))
    })

    it('空回收站 id 应该 落到 unknown 目录', () => {
      const dir = resolveTrashDir(root, '')
      assert.equal(dir, resolve(root, 'unknown'))
    })
  })

  describe('sessionDirectoryFor', () => {
    it('jsonl 单会话目录 应该 返回其父目录', () => {
      const dir = sessionDirectoryFor({ kind: 'jsonl', path: sessionPath })
      assert.equal(dir, sessionDir)
    })

    it('rc.1 zstd 压缩产物（session.jsonl.zstd）应该 返回其父目录', () => {
      const dir = sessionDirectoryFor({
        kind: 'jsonl',
        path: win ? 'C:\\dsh\\sessions\\session-1\\session.jsonl.zstd' : '/dsh/sessions/session-1/session.jsonl.zstd',
      })
      assert.equal(dir, sessionDir)
    })

    it('非 jsonl 后端 应该 返回 undefined', () => {
      assert.equal(sessionDirectoryFor({ kind: 'memory', path: 'session-1' }), undefined)
    })

    it('相对路径 应该 返回 undefined', () => {
      assert.equal(sessionDirectoryFor({ kind: 'jsonl', path: `sessions${sep}session-1${sep}session.jsonl` }), undefined)
    })

    it('根目录路径 应该 返回 undefined', () => {
      assert.equal(sessionDirectoryFor({ kind: 'jsonl', path: rootLevelSession }), undefined)
    })

    it('path 字段漂移（非字符串 / 空串）应该 返回 undefined 而不是抛错', () => {
      assert.equal(sessionDirectoryFor({ kind: 'jsonl', path: undefined }), undefined)
      assert.equal(sessionDirectoryFor({ kind: 'jsonl', path: '' }), undefined)
      assert.equal(sessionDirectoryFor({ kind: 'jsonl', path: null }), undefined)
    })
  })

  describe('sessionDirectoryFromFacts', () => {
    const facts = ( locations) => ({
      headers: [],
      sizes: new Map(),
      locations,
    })

    it('公开 list() 快照带 location 时应该 解析出单会话目录', () => {
      const dir = join(tmpdir(), 'sessions', 'session-a')
      const resolved = sessionDirectoryFromFacts(facts(new Map([['a', { kind: 'jsonl', path: join(dir, 'session.jsonl') }]])), 'a')
      assert.equal(resolved, dir)
    })

    it('pending 会话（快照无 location）应该 返回 undefined', () => {
      assert.equal(sessionDirectoryFromFacts(facts(new Map()), 'pending'), undefined)
    })

    it('非 jsonl 后端的 location 应该 返回 undefined', () => {
      assert.equal(sessionDirectoryFromFacts(facts(new Map([['m', { kind: 'memory', path: 'memory' }]])), 'm'), undefined)
    })
  })

  describe('addedSummaryFor', () => {
    it('普通 header 应该 只含必填字段', () => {
      const summary = addedSummaryFor({ id: 'a', createdAt: 42, isSeeded: false }, true)
      assert.deepEqual(summary, { sessionId: 'a', updatedAt: 42, running: false, blank: true })
    })

    it('subagent header 应该 透出 parent 与 origin 与 cwd', () => {
      const summary = addedSummaryFor({ id: 'b', createdAt: 1, isSeeded: false, parentSession: 'p', origin: 'subagent', cwd: '/w' }, false)
      assert.equal(summary.parentSessionId, 'p')
      assert.equal(summary.origin, 'subagent')
      assert.equal(summary.cwd, '/w')
      assert.equal(summary.blank, false)
    })
  })




  describe('unarchiveArchivedIds + archivedIdsToRemove（整棵子树）', () => {
    const unarchiveHarness = (initialIds) => {
      const calls: string[] = []
      const archived = initialIds.map(String)
      const ctx = {
        workspaceRegistry: {
          get archivedSessionIds() { return archived },
          unarchiveSession: async (id) => {
            calls.push(String(id))
            const index = archived.indexOf(String(id))
            if (index >= 0) archived.splice(index, 1)
          },
        },
        logger: { warn: () => {} },
      }
      return { ctx, calls, archived }
    }

    it('摘根 + 全部后代 应该 逐个经公开 unarchiveSession 移出归档集', async () => {
      const h = unarchiveHarness(['p', 'c', 'gc', 'other'])
      await unarchiveArchivedIds(h.ctx, archivedIdsToRemove('p', ['c', 'gc']))
      assert.deepEqual(h.calls, ['p', 'c', 'gc'])
      assert.deepEqual(h.archived, ['other'])
    })

    it('无子会话的根 应该 只取消根自身', async () => {
      const h = unarchiveHarness(['p', 'other'])
      await unarchiveArchivedIds(h.ctx, archivedIdsToRemove('p', []))
      assert.deepEqual(h.calls, ['p'])
      assert.deepEqual(h.archived, ['other'])
    })

    it('待摘 id 都不在归档集 仍走公开幂等调用且不改变集合', async () => {
      const h = unarchiveHarness(['other'])
      await unarchiveArchivedIds(h.ctx, archivedIdsToRemove('p', ['c', 'gc']))
      assert.deepEqual(h.calls, ['p', 'c', 'gc'])
      assert.deepEqual(h.archived, ['other'])
    })

    it('公开 unarchiveSession 抛错 应该 告警后继续其余 id', async () => {
      const warnings: string[] = []
      const calls: string[] = []
      const ctx = {
        workspaceRegistry: {
          unarchiveSession: async (id) => {
            calls.push(String(id))
            if (String(id) === 'c') throw new Error('listener boom')
          },
        },
        logger: { warn: (message) => { warnings.push(message) } },
      }
      await unarchiveArchivedIds(ctx, ['p', 'c', 'gc'])
      assert.deepEqual(calls, ['p', 'c', 'gc'])
      assert.equal(warnings.length, 1)
      assert.ok(warnings[0].includes('移出归档集失败（c）'))
    })
  })

  describe('archiveRestoredSession', () => {
    it('调用公开 archiveSession；失败只告警不抛出', async () => {
      const calls: string[] = []
      const ok = {
        workspaceRegistry: { archiveSession: async (id) => { calls.push(String(id)) } },
        logger: { warn: () => {} },
      }
      await archiveRestoredSession(ok, 'r-1')
      assert.deepEqual(calls, ['r-1'])

      const warnings: string[] = []
      const bad = {
        workspaceRegistry: { archiveSession: async () => { throw new Error('active') } },
        logger: { warn: (message) => { warnings.push(message) } },
      }
      await archiveRestoredSession(bad, 'r-2')
      assert.equal(warnings.length, 1)
      assert.ok(warnings[0].includes('还原后加入归档集失败（r-2）'))
    })
  })

  describe('alignChildArchives', () => {
    const headerOf = (id, extra = {}) => ({ id, createdAt: 1, isSeeded: false, ...extra })
    const alignHarness = (archivedIds) => {
      const calls: string[] = []
      const archived = archivedIds.map(String)
      const ctx = {
        workspaceRegistry: {
          get archivedSessionIds() { return archived },
          archiveSession: async (id) => {
            calls.push(`archive:${String(id)}`)
            if (!archived.includes(String(id))) archived.push(String(id))
          },
          unarchiveSession: async (id) => {
            calls.push(`unarchive:${String(id)}`)
            const index = archived.indexOf(String(id))
            if (index >= 0) archived.splice(index, 1)
          },
        },
        logger: { info: () => {}, warn: () => {} },
      }
      return { ctx, calls, archived }
    }

    it('headers 应该 经 header 事实缓存取（暖缓存不重复扫盘）', async () => {
      let loads = 0
      const store = createHeaderFactsStore(async () => {
        loads += 1
        return { headers: [], sizes: new Map() }
      }, 30_000, () => 0)
      const { ctx } = alignHarness([])
      await alignChildArchives(ctx, store)
      await alignChildArchives(ctx, store)
      assert.equal(loads, 1)
    })

    it('父已归档而子未归档 应该 经公开 archiveSession 补进归档集', async () => {
      const store = createHeaderFactsStore(async () => ({
        headers: [headerOf('p'), headerOf('c', { parentSession: 'p', origin: 'subagent' })],
        sizes: new Map(),
      }), 30_000, () => 0)
      const { ctx, calls, archived } = alignHarness(['p'])
      await alignChildArchives(ctx, store)
      assert.deepEqual(calls, ['archive:c'])
      assert.deepEqual(archived.map(String).sort(), ['c', 'p'])
    })

    it('父未归档而子仍归档 应该 经公开 unarchiveSession 摘掉子', async () => {
      const store = createHeaderFactsStore(async () => ({
        headers: [headerOf('p'), headerOf('c', { parentSession: 'p', origin: 'subagent' })],
        sizes: new Map(),
      }), 30_000, () => 0)
      const { ctx, calls, archived } = alignHarness(['c'])
      await alignChildArchives(ctx, store)
      assert.deepEqual(calls, ['unarchive:c'])
      assert.deepEqual(archived, [])
    })
  })

  describe('sweepGhostArchivedIds', () => {
    it('不在持久化 header 清单里的归档 id 应该 经公开 unarchiveSession 清理', async () => {
      const calls: string[] = []
      const archived = ['known', 'ghost']
      const warnings: string[] = []
      const ctx = {
        workspaceRegistry: {
          get archivedSessionIds() { return archived },
          unarchiveSession: async (id) => {
            calls.push(String(id))
            const index = archived.indexOf(String(id))
            if (index >= 0) archived.splice(index, 1)
          },
        },
        logger: { warn: (message) => { warnings.push(message) }, info: () => {} },
      }
      const store = createHeaderFactsStore(async () => ({
        headers: [{ id: 'known', createdAt: 1, isSeeded: false }],
        sizes: new Map(),
      }), 30_000, () => 0)
      await sweepGhostArchivedIds(ctx, store)
      assert.deepEqual(calls, ['ghost'])
      assert.deepEqual(archived, ['known'])
      assert.ok(warnings.some(message => message.includes('幽灵归档 id')))
    })
  })



  describe('titlesFor 批量折叠', () => {
    const titleHeader = (id) => ({ id, createdAt: 1, isSeeded: false })

    const titlesCtx = ({ readTitleSnapshots, cacheRow }: TitlesCtxSpec) => ({
      sessions: { get: () => undefined },
      sessionQuery: { readTitleSnapshots },
      get: (name) => (name === 'sessionProjections' ? { getProjectionsFromCache: () => cacheRow } : undefined),
      logger: { warn: () => {} },
    })
    const fulfilled = (id, title) => ({ sessionId: id, status: 'fulfilled', value: { title: { title } } })

    it('多个 miss 应该 只调用一次 readTitleSnapshots，且整批传入全部 id', async () => {
      const calls: string[][] = []
      const ctx = titlesCtx({
        readTitleSnapshots: async (ids) => {
          calls.push(ids.map(String))
          return ids.map(id => fulfilled(String(id), `title-${String(id)}`))
        },
      })
      const titles = await titlesFor(ctx, ['a', 'b', 'c', 'd', 'e'].map(titleHeader), header => header.id)
      assert.equal(calls.length, 1)
      assert.deepEqual(calls[0], ['a', 'b', 'c', 'd', 'e'])
      assert.equal(titles.size, 5)
      assert.equal(titles.get('a'), 'title-a')
      assert.equal(titles.get('e'), 'title-e')
    })

    it('重复 id 应该 去重成一次请求，且每条都拿到同一个标题（不错位）', async () => {
      const calls: string[][] = []
      const ctx = titlesCtx({

        readTitleSnapshots: async (ids) => { calls.push(ids.map(String)); return ids.map(id => fulfilled(String(id), `title-${String(id)}`)) },
      })
      const titles = await titlesFor(ctx, [titleHeader('dup'), titleHeader('dup'), titleHeader('other')], header => `id:${header.id}`)
      assert.deepEqual(calls, [['dup', 'other']])
      assert.equal(titles.get('dup'), 'title-dup')
      assert.equal(titles.get('other'), 'title-other')
      assert.equal(titles.size, 2)
    })

    it('缓存命中 应该 不进折叠批（一次都不调用）', async () => {
      const calls: string[][] = []
      const ctx = titlesCtx({
        cacheRow: { values: { title: 'cached-title' } },
        readTitleSnapshots: async (ids) => { calls.push(ids.map(String)); return ids.map(id => fulfilled(String(id), 'folded')) },
      })
      const titles = await titlesFor(ctx, [titleHeader('a')], header => header.id)
      assert.equal(titles.get('a'), 'cached-title')
      assert.deepEqual(calls, [])
    })

    it('缓存命中应该走 getProjectionsFromCache（不再调用已删除的 cachedSnapshot）', async () => {
      const received: unknown[] = []
      const ctx = {
        sessions: { get: () => undefined },
        sessionQuery: { readTitleSnapshots: async () => { throw new Error('不应折叠') } },
        get: (n) => (n === 'sessionProjections' ? {
          getProjectionsFromCache: (meta, keys) => {
            received.push({ meta, keys })
            return { values: { title: 't-cache' } }
          },
        } : undefined),
        logger: { warn: () => {} },
      }
      const titles = await titlesFor(ctx, [titleHeader('a')], header => header.id)
      assert.equal(titles.get('a'), 't-cache')
      assert.deepEqual((received[0] as { keys: unknown }).keys, ['title'])
    })

    it('单条 rejected（会话已被移走）应该 只退化为该条的 fallback', async () => {
      const ctx = titlesCtx({
        readTitleSnapshots: async (ids) => ids.map(id => String(id) === 'gone'
          ? { sessionId: id, status: 'rejected', reason: new Error('not found') }
          : fulfilled(String(id), `title-${String(id)}`)),
      })
      const titles = await titlesFor(ctx, ['kept', 'gone'].map(titleHeader), header => `id:${header.id}`)
      assert.equal(titles.get('kept'), 'title-kept')
      assert.equal(titles.get('gone'), 'id:gone')
    })

    it('整批抛错（预算超时）应该 全部退化为 fallback 且不抛给调用方', async () => {
      const ctx = titlesCtx({
        readTitleSnapshots: async () => { throw new Error('budget abort') },
      })
      const titles = await titlesFor(ctx, ['x', 'y'].map(titleHeader), header => `id:${header.id}`)
      assert.deepEqual([...titles], [['x', 'id:x'], ['y', 'id:y']])
    })

    it('空输入 应该 不调用 readTitleSnapshots', async () => {
      let calls = 0
      const ctx = titlesCtx({ readTitleSnapshots: async () => { calls += 1; return [] } })
      const titles = await titlesFor(ctx, [], header => header.id)
      assert.equal(titles.size, 0)
      assert.equal(calls, 0)
    })
  })

  describe('labelFromSubagentIdentity（权威判定）', () => {
    it('identity 带 label 应该 返回该标签', () => {
      assert.equal(labelFromSubagentIdentity({ mode: 'continuable', label: '审查卸载残留', seq: 7 }), '审查卸载残留')
    })

    it('identity 存在但无 label（one-shot 可选）应该 返回 null（权威无标签，非「未定」）', () => {
      assert.equal(labelFromSubagentIdentity({ mode: 'one-shot', seq: 7 }), null)
    })

    it('identity 为 null（未折到描述符）应该 返回 undefined（仍需折叠）', () => {
      assert.equal(labelFromSubagentIdentity(null), undefined)
    })

    it('identity 缺失 / 形状异常 应该 返回 undefined（仍需折叠）', () => {
      assert.equal(labelFromSubagentIdentity(undefined), undefined)
      assert.equal(labelFromSubagentIdentity('not-an-object'), undefined)
    })

    it('label 为空白串 应该 按无标签处理（返回 null）', () => {
      assert.equal(labelFromSubagentIdentity({ mode: 'one-shot', label: '   ', seq: 1 }), null)
    })
  })

  describe('workspaceIndexFor（工作区归属预建索引）', () => {
    it('按会话 id 汇总持有工作区，顺序与工作区列表一致', () => {
      const index = workspaceIndexFor([
        { id: 'w1', sessionIds: ['s1', 's2'] },
        { id: 'w2', sessionIds: ['s2', 's3'] },
      ])
      assert.deepEqual(index.get('s1'), ['w1'])
      assert.deepEqual(index.get('s2'), ['w1', 'w2'])
      assert.deepEqual(index.get('s3'), ['w2'])
      assert.equal(index.get('s4'), undefined)
    })

    it('同一工作区内重复的 sessionId 条目应该 只记一次', () => {
      const index = workspaceIndexFor([{ id: 'w1', sessionIds: ['s1', 's1', 's2'] }])
      assert.deepEqual(index.get('s1'), ['w1'])
      assert.deepEqual(index.get('s2'), ['w1'])
    })

    it('无工作区输入应该 返回空索引', () => {
      assert.equal(workspaceIndexFor([]).size, 0)
    })
  })

  describe('subagentLabel 三档读链', () => {
    const labelHeader = (id, extra = {}) => ({ id, createdAt: 1, isSeeded: false, origin: 'subagent', ...extra })


    const viewWithKeys = (row, keys) => {
      const selected = keys === undefined ? undefined : new Set(keys)
      if (row === undefined) return undefined
      if (selected === undefined || selected.has('subagent')) return row
      return { values: {} }
    }


    const cacheStub = (row, throws = false) => (meta, keys) => {
      void meta
      if (throws) throw new Error('cache boom')
      return viewWithKeys(row, keys)
    }


    const labelCtx = ({ live, cacheRow, cacheThrows = false, observe, observeThrows = false }: LabelCtxSpec) => ({
      sessions: { get: () => live },
      get: (name) => {
        if (name === 'sessionProjections') {
          return {
            ...live === undefined ? {} : { getProjections: () => ({ values: { subagent: { label: 'live-label', seq: 7 } } }) },
            getProjectionsFromCache: cacheStub(cacheRow, cacheThrows),
          }
        }
        if (name === 'sessionQuery') {
          return { observeSession: observeThrows ? async () => { throw new Error('fold boom') } : observe }
        }
        return undefined
      },
      logger: { warn: () => {} },
    })

    it('live 子会话 应该 走注册表快照', async () => {
      const ctx = labelCtx({ live: { live: true, isOwnSeq: () => true } })
      assert.equal(await subagentLabel(ctx, labelHeader('live-1')), 'live-label')
    })


    it('live 快照 identity 非自有（fork seed 祖先描述符）应该 不出标签', async () => {
      const ctx = {
        sessions: { get: () => ({ isOwnSeq: () => false }) },
        get: (name) => {
          if (name === 'sessionProjections') {
            return { getProjections: () => ({ values: { subagent: { mode: 'one-shot', label: '祖先标签', seq: 7 } } }) }
          }
          return undefined
        },
        logger: { warn: () => {} },
      }
      assert.equal(await subagentLabel(ctx, labelHeader('live-seed-window-1')), undefined)
    })

    it('live 快照 identity seq 畸形 应该 保守不出标签（不抛 SessionSeq TypeError）', async () => {
      const ctx = {
        sessions: { get: () => ({ isOwnSeq: () => true }) },
        get: (name) => {
          if (name === 'sessionProjections') {
            return { getProjections: () => ({ values: { subagent: { mode: 'one-shot', label: 'x', seq: -1 } } }) }
          }
          return undefined
        },
        logger: { warn: () => {} },
      }
      assert.equal(await subagentLabel(ctx, labelHeader('live-badseq-1')), undefined)
    })

    it('live 缺 isOwnSeq 能力 应该 静默保守不出标签（不抛不告警）', async () => {
      let warned = 0
      const ctx = {
        sessions: { get: () => ({ live: true }) },
        get: (name) => {
          if (name === 'sessionProjections') {
            return { getProjections: () => ({ values: { subagent: { mode: 'one-shot', label: 'x', seq: 7 } } }) }
          }
          return undefined
        },
        logger: { warn: () => { warned += 1 } },
      }
      assert.equal(await subagentLabel(ctx, labelHeader('live-nocap-1')), undefined)
      assert.equal(warned, 0)
    })

    it('冷会话 + 缓存命中 应该 用缓存行标签', async () => {
      const ctx = labelCtx({ cacheRow: { values: { subagent: { label: 'cached-label' } } } })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-cache-1')), 'cached-label')
    })


    it('缓存落空 + 未种子 应该 从日志折叠并释放租约', async () => {
      let disposed = 0
      const ctx = labelCtx({
        cacheRow: undefined,
        observe: async () => ({
          header: { createdAt: 1 },
          projections: { values: { subagent: { label: 'folded-label' } } },
          dispose: () => { disposed += 1 },
        }),
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-fold-1')), 'folded-label')
      assert.equal(disposed, 1)
    })

    it('rc.1 Disposable 租约（仅 Symbol.dispose）应该 正确释放', async () => {
      let disposed = 0
      const ctx = labelCtx({
        cacheRow: undefined,
        observe: async () => ({
          header: { createdAt: 1 },
          projections: { values: { subagent: { label: 'rc1-label' } } },
          [Symbol.dispose]: () => { disposed += 1 },
        }),
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-fold-rc1')), 'rc1-label')
      assert.equal(disposed, 1)
    })

    it('缓存读取抛错 应该 继续走日志折叠档', async () => {
      const ctx = labelCtx({
        cacheThrows: true,
        observe: async () => ({
          header: { createdAt: 1 },
          projections: { values: { subagent: { label: 'folded-after-cache-boom' } } },
          dispose: () => {},
        }),
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-fold-2')), 'folded-after-cache-boom')
    })

    it('种子冷会话 应该 不走日志折叠档（OOM 场景门）', async () => {
      let observed = 0
      const ctx = labelCtx({
        cacheRow: undefined,
        observe: async () => { observed += 1; return undefined },
      })
      assert.equal(await subagentLabel(ctx, labelHeader('seeded-1', { isSeeded: true })), undefined)
      assert.equal(observed, 0)
    })

    it('日志折叠抛错 应该 回退 undefined', async () => {
      const ctx = labelCtx({ cacheRow: undefined, observeThrows: true })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-fold-3')), undefined)
    })

    it('折叠成功结果 应该 按 sessionId 记忆（二次调用不再折叠）', async () => {
      let observed = 0
      const ctx = labelCtx({
        cacheRow: undefined,
        observe: async () => {
          observed += 1
          return { header: { createdAt: 1 }, projections: { values: { subagent: { label: 'memo-label' } } }, dispose: () => {} }
        },
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-fold-4')), 'memo-label')
      assert.equal(await subagentLabel(ctx, labelHeader('cold-fold-4')), 'memo-label')
      assert.equal(observed, 1)
    })

    it('折叠记忆超过 LRU 上限 应该 淘汰最旧条目（有界不无限累积）', async () => {
      const observed = new Map()
      const ctx = {
        sessions: { get: () => undefined },
        get: (name) => {
          if (name === 'sessionQuery') {
            return {
              observeSession: async (id) => {
                const key = String(id)
                observed.set(key, (observed.get(key) ?? 0) + 1)
                return { header: { createdAt: 1 }, projections: { values: { subagent: { label: `label-${key}` } } }, dispose: () => {} }
              },
            }
          }
          return undefined
        },
        logger: { warn: () => {} },
      }
      for (let i = 0; i <= FOLDED_LABEL_CACHE_MAX_ENTRIES; i++) {
        assert.equal(await subagentLabel(ctx, labelHeader(`evict-${i}`)), `label-evict-${i}`)
      }

      assert.equal(await subagentLabel(ctx, labelHeader('evict-0')), 'label-evict-0')
      assert.equal(observed.get('evict-0'), 2)
    })

    it('观察生命周期与 header 不一致 应该 拒绝并释放租约', async () => {
      let disposed = 0
      const ctx = labelCtx({
        cacheRow: undefined,
        observe: async () => ({
          header: { createdAt: 99 },
          projections: { values: { subagent: { label: 'stale-label' } } },
          dispose: () => { disposed += 1 },
        }),
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-fold-5')), undefined)
      assert.equal(disposed, 1)
    })



    it('缓存行 identity 存在但无 label 应该 直接结束（不再折叠日志）', async () => {
      let observed = 0
      const ctx = labelCtx({
        cacheRow: { values: { subagent: { mode: 'one-shot', seq: 7 } } },
        observe: async () => { observed += 1; return undefined },
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-nolabel-1')), undefined)
      assert.equal(observed, 0)
    })

    it('缓存行 identity 为 null（未折到描述符）应该 继续走折叠档', async () => {
      const ctx = labelCtx({
        cacheRow: { values: { subagent: null } },
        observe: async () => ({
          header: { createdAt: 1 },
          projections: { values: { subagent: { mode: 'continuable', label: 'folded-after-null' } } },
          dispose: () => {},
        }),
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-null-1')), 'folded-after-null')
    })

    it('权威无标签结论 应该 被记忆（二次调用不再折叠）', async () => {
      let observed = 0
      const ctx = labelCtx({
        cacheRow: undefined,
        observe: async () => {
          observed += 1
          return {
            header: { createdAt: 1 },
            projections: { values: { subagent: { mode: 'one-shot', seq: 3 } } },
            dispose: () => {},
          }
        },
      })
      assert.equal(await subagentLabel(ctx, labelHeader('cold-memo-null')), undefined)
      assert.equal(await subagentLabel(ctx, labelHeader('cold-memo-null')), undefined)
      assert.equal(observed, 1)
    })

    it('折叠抛错（非权威）应该 不记忆，下次仍可重试', async () => {
      let observed = 0
      const ctx = {
        sessions: { get: () => undefined },
        get: (name) => {
          if (name === 'sessionQuery') {
            return {
              observeSession: async () => {
                observed += 1
                throw new Error('fold boom')
              },
            }
          }
          return undefined
        },
        logger: { warn: () => {} },
      }
      assert.equal(await subagentLabel(ctx, labelHeader('cold-retry-1')), undefined)
      assert.equal(await subagentLabel(ctx, labelHeader('cold-retry-1')), undefined)
      assert.equal(observed, 2)
    })
  })

  describe('投影缓存服务面（公共读 / 公共写回）', () => {
    const projectionHeader = { id: 's1', createdAt: 1, isSeeded: false, version: 4 }

    it('cachedSnapshotOf 应该 走 sessionProjections.getProjectionsFromCache 并透传 keys', () => {
      const received: Array<Record<string, unknown>> = []
      const block = { asOfSeq: 7, values: { title: '缓存标题' } }
      const ctx = {
        get: (name) => (name === 'sessionProjections'
          ? { getProjectionsFromCache: (meta, keys) => { received.push({ meta, keys }); return block } }
          : undefined),
        logger: { warn: () => {} },
      }
      assert.equal(cachedSnapshotOf(ctx, projectionHeader, ['title'])?.values.title, '缓存标题')
      assert.deepEqual(received[0].keys, ['title'])
    })

    it('cachedSnapshotOf 形状异常 / 抛错 应该 返回 undefined 而不是抛穿', () => {
      const badShape = { get: () => ({ getProjectionsFromCache: () => ({ values: null }) }), logger: { warn: () => {} } }
      assert.equal(cachedSnapshotOf(badShape, projectionHeader, undefined), undefined)
      const throws = {
        get: () => ({ getProjectionsFromCache: () => { throw new Error('cache boom') } }),
        logger: { warn: () => {} },
      }
      assert.equal(cachedSnapshotOf(throws, projectionHeader, undefined), undefined)
    })

    it('seedColdProjections 应该 经 sessionData.open + sessions.prepare + cache.write 回填', async () => {
      const calls: string[] = []
      const block = { asOfSeq: 9, values: { title: '回填标题' } }
      const ctx = {
        sessions: { prepare: () => { calls.push('prepare'); return { fake: true } } },
        get: (name) => {
          if (name === 'sessionData') {
            return {
              open: async () => {
                calls.push('open')
                return {
                  flush: async () => { calls.push('flush') },
                  close: async () => { calls.push('close') },
                }
              },
            }
          }
          if (name === 'sessionProjectionCache') return { write: async () => { calls.push('write') } }
          if (name === 'sessionProjections') return { getProjections: () => block, getProjectionsFromCache: () => block }
          return undefined
        },
        logger: { warn: () => {} },
      }
      assert.equal((await seedColdProjections(ctx, projectionHeader))?.values.title, '回填标题')
      assert.deepEqual(calls, ['open', 'prepare', 'flush', 'write', 'close'])
    })

    it('seedColdProjections 打开失败 应该 返回 undefined 并告警', async () => {
      const warnings: string[] = []
      const ctx = {
        sessions: { prepare: () => ({ fake: true }) },
        get: (name) => {
          if (name === 'sessionData') return { open: async () => { throw new Error('open boom') } }
          if (name === 'sessionProjectionCache') return { write: async () => {} }
          if (name === 'sessionProjections') return { getProjections: () => ({ values: {} }) }
          return undefined
        },
        logger: { warn: (message) => { warnings.push(message) } },
      }
      assert.equal(await seedColdProjections(ctx, projectionHeader), undefined)
      assert.ok(warnings.some(message => message.includes('open boom')))
    })

    it('canWriteProjectionCache 应该 要求四个公共能力齐备', () => {
      const full = {
        sessions: { prepare: () => ({}) },
        get: (name) => {
          if (name === 'sessionData') return { open: async () => ({}) }
          if (name === 'sessionProjectionCache') return { write: async () => {} }
          if (name === 'sessionProjections') return { getProjections: () => ({ values: {} }) }
          return undefined
        },
        logger: { warn: () => {} },
      }
      assert.equal(canWriteProjectionCache(full), true)
      const missingCache = { ...full, get: (name) => name === 'sessionData' ? { open: async () => ({}) } : name === 'sessionProjections' ? { getProjections: () => ({ values: {} }) } : undefined }
      assert.equal(canWriteProjectionCache(missingCache), false)
      assert.equal(canWriteProjectionCache({ get: () => undefined, logger: { warn: () => {} } }), false)
    })
  })

})
