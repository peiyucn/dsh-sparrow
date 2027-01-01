

import type { Context } from '@deepseek-ai/cordis'
import type { SessionHeader } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session'
import type { SessionFacts } from './archive.js'
import {
  PACKAGE_NAME,
} from './constants.js'




interface ProjectionsLike {
  getProjectionsFromCache?: (
    header: SessionHeader,
    keys?: readonly string[],
    options?: { acceptLowerFormatVersion?: boolean },
  ) => unknown
  getProjections?: (subject: unknown, keys?: readonly string[]) => unknown
  summaryKeys?: () => ReadonlySet<string> | readonly string[]
}

interface SessionDataLike {
  flush?(): Promise<void>
  close?(): Promise<void>
}

interface SessionDataServiceLike {
  open?(id: unknown, options: { mode: 'write' }): Promise<SessionDataLike>
}

interface SessionsLike {
  prepare?(data: unknown, options: { mode: 'restore' }): unknown
}

interface CacheWriterLike {
  write?(session: unknown): Promise<void>
}


export interface ProjectionBlock {
  readonly asOfSeq: number
  readonly values: Record<string, unknown>
}

function projectionsService(ctx: Context): ProjectionsLike | undefined {
  return ctx.get('sessionProjections') as unknown as ProjectionsLike | undefined
}


function projectionBlockOf(raw: unknown): ProjectionBlock | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  const snapshot = raw as { readonly asOfSeq?: unknown; readonly values?: unknown }
  const values = snapshot.values
  if (typeof values !== 'object' || values === null || Array.isArray(values)) return undefined
  return {
    asOfSeq: typeof snapshot.asOfSeq === 'number' && Number.isFinite(snapshot.asOfSeq) ? snapshot.asOfSeq : 0,
    values: values as Record<string, unknown>,
  }
}


export function cachedSnapshotOf(
  ctx: Context,
  header: SessionHeader,
  keys?: readonly string[],
): ProjectionBlock | undefined {
  const projections = projectionsService(ctx)
  const fn = projections?.getProjectionsFromCache
  if (typeof fn !== 'function') return undefined
  try {
    return projectionBlockOf(fn.call(projections, header, keys))
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: 投影缓存读取失败（${String(header.id)}）：${error instanceof Error ? error.message : String(error)}`)
    return undefined
  }
}


export async function seedColdProjections(
  ctx: Context,
  header: SessionHeader,
): Promise<ProjectionBlock | undefined> {
  const projections = projectionsService(ctx)
  const dataService = ctx.get('sessionData') as unknown as SessionDataServiceLike | undefined
  const cache = ctx.get('sessionProjectionCache') as unknown as CacheWriterLike | undefined
  const sessions = ctx.sessions as unknown as SessionsLike | undefined
  const read = projections?.getProjections
  if (typeof read !== 'function'
    || typeof dataService?.open !== 'function'
    || typeof cache?.write !== 'function'
    || typeof sessions?.prepare !== 'function') return undefined
  let data: SessionDataLike
  try {
    data = await dataService.open(header.id, { mode: 'write' })
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: 投影缓存回填打开会话数据失败（${String(header.id)}）：${error instanceof Error ? error.message : String(error)}`)
    return undefined
  }
  try {
    const session = sessions.prepare(data, { mode: 'restore' })
    await data.flush?.()
    await cache.write(session)
    return projectionBlockOf(read.call(projections, session))
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: 投影缓存回填失败（${String(header.id)}）：${error instanceof Error ? error.message : String(error)}`)
    return undefined
  } finally {
    try {
      await data.close?.()
    } catch {
    }
  }
}


export function summaryBlockOf(ctx: Context, block: ProjectionBlock | undefined): ProjectionBlock | undefined {
  if (block === undefined) return undefined
  const registry = projectionsService(ctx)
  const summaryKeys = registry?.summaryKeys
  if (registry === undefined || typeof summaryKeys !== 'function') return block
  try {
    const values: Record<string, unknown> = {}
    for (const key of summaryKeys.call(registry)) {
      if (Object.hasOwn(block.values, key)) values[key] = block.values[key]
    }
    return { asOfSeq: block.asOfSeq, values }
  } catch {
    return block
  }
}


export function canWriteProjectionCache(ctx: Context): boolean {
  const projections = projectionsService(ctx)
  const dataService = ctx.get('sessionData') as unknown as SessionDataServiceLike | undefined
  const cache = ctx.get('sessionProjectionCache') as unknown as CacheWriterLike | undefined
  const sessions = ctx.sessions as unknown as SessionsLike | undefined
  return typeof projections?.getProjections === 'function'
    && typeof dataService?.open === 'function'
    && typeof cache?.write === 'function'
    && typeof sessions?.prepare === 'function'
}


function factsOfValues(values: Record<string, unknown>): SessionFacts | undefined {
  const stats = values.sessionStats as { turns?: unknown; decodeTokens?: unknown } | undefined
  const meta = values.sessionListMetadata as { lastPromptAt?: unknown } | undefined
  const turns = typeof stats?.turns === 'number' ? stats.turns : undefined
  const decodeTokens = typeof stats?.decodeTokens === 'number' ? stats.decodeTokens : undefined
  const lastPromptAt = typeof meta?.lastPromptAt === 'number' ? meta.lastPromptAt : undefined
  if (turns === undefined && decodeTokens === undefined && lastPromptAt === undefined) return undefined
  return {
    ...(turns === undefined ? {} : { turns }),
    ...(decodeTokens === undefined ? {} : { decodeTokens }),
    ...(lastPromptAt === undefined ? {} : { lastPromptAt }),
  }
}


export function sessionFacts(ctx: Context, header: SessionHeader): SessionFacts | undefined {
  const block = cachedSnapshotOf(ctx, header, ['sessionStats', 'sessionListMetadata'])
  return block === undefined ? undefined : factsOfValues(block.values)
}


export function readStrayBlankness(ctx: Context, header: SessionHeader): boolean {
  const block = cachedSnapshotOf(ctx, header, ['sessionListMetadata', 'sessionStats'])
  if (block === undefined) return false
  const meta = block.values.sessionListMetadata as { blank?: unknown } | undefined
  if (meta?.blank === true) return true
  const stats = block.values.sessionStats as { turns?: unknown } | undefined
  return stats?.turns === 0
}
