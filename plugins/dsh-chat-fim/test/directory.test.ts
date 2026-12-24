import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { resolveDirectoryStore } from '../lib/client/directory.js'
import type { ModelDirectoryLookup } from '../src/client/directory.ts'

const SESSION_ID = 'directory-session' as SessionId
const STORE = { provider: 'deepseek-official', model: 'deepseek-v4-flash' }

describe('可选 modelDirectories 服务：目录 store 解析', () => {
  it('服务缺席 应该返回 undefined 而不抛错', () => {
    const lookup: ModelDirectoryLookup<typeof STORE> = { get: () => undefined }
    assert.equal(resolveDirectoryStore(lookup, SESSION_ID), undefined)
  })

  it('服务晚到 应该先降级，就绪后返回该会话的公开 store', () => {
    const state: { available?: { directoryFor(id: SessionId): { store: typeof STORE } } } = {}
    const ids: SessionId[] = []
    const lookup: ModelDirectoryLookup<typeof STORE> = {
      get: (name) => {
        assert.equal(name, 'modelDirectories')
        return state.available
      },
    }
    assert.equal(resolveDirectoryStore(lookup, SESSION_ID), undefined)
    state.available = {
      directoryFor: (id) => {
        ids.push(id)
        return { store: STORE }
      },
    }
    assert.equal(resolveDirectoryStore(lookup, SESSION_ID), STORE)
    assert.deepEqual(ids, [SESSION_ID])
  })

  it('服务查询或 directoryFor 抛出（会话未知等）应该降级为 undefined', () => {
    const lookupThrows: ModelDirectoryLookup<typeof STORE> = {
      get: () => { throw new Error('service unavailable') },
    }
    assert.equal(resolveDirectoryStore(lookupThrows, SESSION_ID), undefined)

    const directoryThrows: ModelDirectoryLookup<typeof STORE> = {
      get: () => ({ directoryFor: () => { throw new Error('unknown session') } }),
    }
    assert.equal(resolveDirectoryStore(directoryThrows, SESSION_ID), undefined)
  })
})
