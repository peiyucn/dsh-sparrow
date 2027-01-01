

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type {} from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session-persistence'
import type {} from '@deepseek-ai/dsh-session-query'
import type {} from '@deepseek-ai/dsh-storage-domain'
import type {} from '@deepseek-ai/dsh-workspace'
import { assertCapabilities, assertHostCompatible } from './compat.js'
import { PACKAGE_NAME } from './constants.js'


export function assertHostGates(ctx: Context): void {

  assertHostCompatible(ctx, PACKAGE_NAME)
  assertCapabilities(ctx, PACKAGE_NAME, [
    { name: 'webServer.register', ok: typeof ctx.webServer?.register === 'function' },
    { name: 'sessions', ok: ctx.sessions !== undefined },
    { name: 'agents', ok: ctx.agents !== undefined },
    { name: 'workspaceRegistry', ok: ctx.workspaceRegistry !== undefined },
    { name: 'workspaceRegistry.deleteSession', ok: typeof ctx.workspaceRegistry?.deleteSession === 'function' },
    { name: 'workspaceRegistry.canDeleteSessions', ok: typeof ctx.workspaceRegistry?.canDeleteSessions === 'boolean' },
    { name: 'sessionPersistence.list', ok: typeof ctx.sessionPersistence?.list === 'function' },
    { name: 'sessionQuery', ok: ctx.sessionQuery !== undefined },
    { name: 'storageDomain', ok: ctx.storageDomain !== undefined },
  ])
}
