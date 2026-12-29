import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { EnvironmentView, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client'
import {
  createWorkspaceAccess, findWorkspaceForPath, findWorkspaceRootForPath, joinUnderRoot, relativeToWorkspace, workspaceViewsFrom,
} from '../../lib/client/notebook/workspaces.js'

const workspaces = [
  { workspaceId: 'w1', path: 'C:/repo', title: 'repo', roots: ['C:/repo'] },
  { workspaceId: 'w2', path: 'C:\\repo\\nested', title: 'nested', roots: ['C:\\repo\\nested'] },
]

function workspaceItem(workspaceId: string, defaultEnvironmentId: string, path: string, title: string): WorkspaceView {
  return { workspaceId, defaultEnvironmentId, path, title, sessionIds: [], createdAt: '', updatedAt: '' } as unknown as WorkspaceView
}

function environmentItem(environmentId: string, paths: readonly string[]): EnvironmentView {
  return {
    environmentId,
    resources: paths.map(path => ({ kind: 'dir' as const, path })),
    createdAt: '',
    updatedAt: '',
  } as unknown as EnvironmentView
}

describe('批注入口：工作区匹配', () => {
  it('取最长匹配，嵌套工作区不被父级遮住', () => {
    assert.equal(findWorkspaceForPath(workspaces, 'C:/repo/nested/note.md')?.workspaceId, 'w2')
    assert.equal(findWorkspaceForPath(workspaces, 'C:/repo/other/note.md')?.workspaceId, 'w1')
  })

  it('Windows 驱动器路径大小写折叠', () => {
    assert.equal(findWorkspaceForPath(workspaces, 'c:\\REPO\\note.md')?.workspaceId, 'w1')
    assert.equal(findWorkspaceForPath(workspaces, 'C:\\REPO\\NESTED\\note.md')?.workspaceId, 'w2')
  })

  it('工作区外的文件返回 undefined', () => {
    assert.equal(findWorkspaceForPath(workspaces, 'C:/elsewhere/note.md'), undefined)
  })

  it('相对路径按工作区根切分并统一斜杠', () => {
    assert.equal(relativeToWorkspace('C:\\repo\\nested\\a\\b.md', 'C:\\repo\\nested'), 'a/b.md')
    assert.equal(relativeToWorkspace('C:/repo/note.md', 'C:/repo'), 'note.md')
    assert.equal(relativeToWorkspace('/a/b.md', '/'), 'a/b.md')
    assert.equal(joinUnderRoot('C:\\repo', 'a\\b.md'), 'C:/repo/a/b.md')
    assert.equal(joinUnderRoot('/ws/', '/note.md'), '/ws/note.md')
  })
})

describe('多目录工作区：环境资源与根匹配', () => {
  it('按 defaultEnvironmentId 关联对应环境，资源目录全部成为根，主目录取第一个', () => {
    const views = workspaceViewsFrom(
      [
        workspaceItem('w1', 'e1', '/repo/one', '多目录'),
        workspaceItem('w2', 'e2', '/repo/two', '另一个'),
        workspaceItem('w3', 'missing', '/fallback/three', '环境尚未到达'),
      ],
      [
        environmentItem('e1', ['/repo/one', '/shared/tools']),
        environmentItem('e2', ['/repo/two']),
        environmentItem('other', ['/ignored']),
      ],
    )
    assert.deepEqual(views, [
      { workspaceId: 'w1', title: '多目录', path: '/repo/one', roots: ['/repo/one', '/shared/tools'] },
      { workspaceId: 'w2', title: '另一个', path: '/repo/two', roots: ['/repo/two'] },
      { workspaceId: 'w3', title: '环境尚未到达', path: '/fallback/three', roots: ['/fallback/three'] },
    ])
  })

  it('同一工作区的副目录也能匹配，并返回真正命中的根', () => {
    const views = workspaceViewsFrom(
      [workspaceItem('w1', 'e1', '/repo/one', '多目录'), workspaceItem('w2', 'e2', '/repo/two', '另一个')],
      [environmentItem('e1', ['/repo/one', '/shared/tools']), environmentItem('e2', ['/repo/two'])],
    )
    const match = findWorkspaceRootForPath(views, '/shared/tools/pkg/note.md')
    assert.equal(match?.workspace.workspaceId, 'w1')
    assert.equal(match?.rootPath, '/shared/tools')
    assert.equal(findWorkspaceForPath(views, '/shared/tools/pkg/note.md')?.workspaceId, 'w1')
  })

  it('跨工作区按最长根匹配，同级前缀不被误判，Windows 大小写与根目录也正确', () => {
    const views = [
      { workspaceId: 'wide', title: 'wide', path: '/repo', roots: ['/repo', '/shared'] },
      { workspaceId: 'nested', title: 'nested', path: '/repo/nested', roots: ['/repo/nested'] },
      { workspaceId: 'deeper', title: 'deeper', path: '/shared/sub', roots: ['/shared/sub'] },
      { workspaceId: 'drive', title: 'drive', path: 'D:/work', roots: ['D:/'] },
    ]
    assert.equal(findWorkspaceRootForPath(views, '/repo/note.md')?.workspace.workspaceId, 'wide')
    assert.equal(findWorkspaceRootForPath(views, '/repo/nested/note.md')?.rootPath, '/repo/nested')
    assert.equal(findWorkspaceRootForPath(views, '/repo/nestedness/note.md')?.workspace.workspaceId, 'wide')
    assert.equal(findWorkspaceRootForPath(views, '/shared/sub/note.md')?.workspace.workspaceId, 'deeper')
    assert.equal(findWorkspaceRootForPath(views, 'd:\\WORK\\note.md')?.rootPath, 'D:/')
    assert.equal(findWorkspaceRootForPath(views, '/elsewhere/note.md'), undefined)
  })
})

describe('工作区访问：双快照订阅与官方编辑入口', () => {
  it('环境资源变化会通知订阅者并更新可用根', async () => {
    const listListeners = new Set<() => void>()
    const environmentListeners = new Set<() => void>()
    const items: readonly WorkspaceView[] = [workspaceItem('w1', 'e1', '/repo/one', 'repo')]
    let environments: readonly EnvironmentView[] = [environmentItem('e1', ['/repo/one'])]
    const created: string[] = []
    const service = {
      list: {
        getSnapshot: () => ({ items, archivedSessionIds: [], pinnedSessionIds: [], state: 'idle', phase: 'ready', error: null }),
        subscribe: (listener: () => void) => { listListeners.add(listener); return () => { listListeners.delete(listener) } },
      },
      environments: {
        getSnapshot: () => environments,
        subscribe: (listener: () => void) => {
          environmentListeners.add(listener)
          return () => { environmentListeners.delete(listener) }
        },
      },
      create: async ({ path }: { path: string }) => {
        created.push(path)
        return workspaceItem('w-new', 'e-new', path, 'new')
      },
    }
    const access = createWorkspaceAccess()
    let notifications = 0
    const unsubscribe = access.subscribe(() => { notifications += 1 })
    const detach = access.attach(service as never)
    assert.equal(access.isSettled(), true)
    assert.deepEqual(access.list().map(view => view.roots), [['/repo/one']])
    assert.equal(listListeners.size, 1)
    assert.equal(environmentListeners.size, 1)

    environments = [environmentItem('e1', ['/repo/one', '/repo/extra'])]
    for (const listener of environmentListeners) listener()
    assert.deepEqual(access.list().map(view => view.roots), [['/repo/one', '/repo/extra']])
    assert.ok(notifications >= 1)

    const createdView = await access.createFromPicker()
    assert.equal(createdView, null, '未接官方导航时不能伪造目录选择')

    const picked: string[] = []
    const detachedNavigation = access.attachNavigation({
      pickDirectory: async () => '/picked',
      editProject: (workspaceId: string) => { picked.push(`edit:${workspaceId}`) },
    } as never)
    assert.deepEqual(await access.createFromPicker(), {
      workspaceId: 'w-new', title: 'new', path: '/picked', roots: ['/picked'],
    })
    assert.deepEqual(created, ['/picked'])
    assert.equal(access.editWorkspace('w1'), true)
    assert.deepEqual(picked, ['edit:w1'])

    unsubscribe()
    detach()
    detachedNavigation()
    assert.equal(listListeners.size, 0)
    assert.equal(environmentListeners.size, 0)
    assert.deepEqual(access.list(), [])
    assert.equal(access.editWorkspace('w1'), false)
  })

  it('安装目录内的目录被拒后先询问，再带 acceptInstallationDirectory 重试', async () => {
    const calls: Array<{ readonly path: string; readonly acceptInstallationDirectory?: boolean }> = []
    const service = {
      list: {
        getSnapshot: () => ({ items: [], archivedSessionIds: [], pinnedSessionIds: [], state: 'idle', phase: 'ready', error: null }),
        subscribe: () => () => {},
      },
      environments: { getSnapshot: () => [], subscribe: () => () => {} },
      create: async (input: { readonly path: string; readonly acceptInstallationDirectory?: boolean }) => {
        calls.push({ ...input })
        if (input.acceptInstallationDirectory !== true) {
          throw Object.assign(new Error('workspace create failed'), {
            name: 'WorkspaceCreateError',
            rpcError: {
              code: 'workspace/installation-directory',
              message: `"${input.path}" is inside the installation directory`,
              details: { path: input.path },
            },
          })
        }
        return workspaceItem('w-install', 'e-install', input.path, 'install')
      },
    }
    const access = createWorkspaceAccess()
    access.attach(service as never)
    const detach = access.attachNavigation({
      pickDirectory: async () => '/install/notes',
      editProject: () => {},
    } as never)
    const prompts: string[] = []
    assert.equal(await access.createFromPicker(async (path) => {
      prompts.push(path)
      return false
    }), null)
    assert.deepEqual(calls, [{ path: '/install/notes' }])
    assert.deepEqual(await access.createFromPicker(async (path) => {
      prompts.push(path)
      return true
    }), { workspaceId: 'w-install', title: 'install', path: '/install/notes', roots: ['/install/notes'] })
    assert.deepEqual(calls, [
      { path: '/install/notes' },
      { path: '/install/notes' },
      { path: '/install/notes', acceptInstallationDirectory: true },
    ])
    assert.deepEqual(prompts, ['/install/notes', '/install/notes'])
    detach()
  })

  it('非安装目录拒绝原样抛出，不弹确认', async () => {
    const service = {
      list: {
        getSnapshot: () => ({ items: [], archivedSessionIds: [], pinnedSessionIds: [], state: 'idle', phase: 'ready', error: null }),
        subscribe: () => () => {},
      },
      environments: { getSnapshot: () => [], subscribe: () => () => {} },
      create: async () => {
        throw Object.assign(new Error('invalid path'), {
          name: 'WorkspaceCreateError',
          rpcError: { code: 'workspace/invalid-path', message: 'invalid path', details: { path: '/bad' } },
        })
      },
    }
    const access = createWorkspaceAccess()
    access.attach(service as never)
    const detach = access.attachNavigation({
      pickDirectory: async () => '/bad',
      editProject: () => {},
    } as never)
    let prompted = 0
    await assert.rejects(
      access.createFromPicker(async () => {
        prompted += 1
        return true
      }),
      (error: { readonly name?: string; readonly rpcError?: { readonly code?: string } }) => (
        error.name === 'WorkspaceCreateError' && error.rpcError?.code === 'workspace/invalid-path'
      ),
    )
    assert.equal(prompted, 0)
    detach()
  })
})
