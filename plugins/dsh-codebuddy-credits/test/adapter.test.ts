
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isHarnessError, LlmError } from '@deepseek-ai/dsh-llm'
import type { StreamChunk } from '@deepseek-ai/dsh-llm'
import { CodeBuddyAdapter, ADAPTIVE_RUNGS, effectiveReasoningEffort, mapFinish, mapUsage, parseSseLine, toWireMessages, toWireTools } from '../lib/adapter.js'
import { BASE_URL } from '../lib/constants.js'
import { NEUTRALIZER_MARKERS } from '../lib/fingerprints.js'

type BlockEndChunk = Extract<StreamChunk, { type: 'block-end' }>


const originalFetch = globalThis.fetch

describe('toWireTools', () => {
  it('DSH 工具 schema 包成 OpenAI function 信封（name/description/parameters 原位）', () => {
    const wire = toWireTools([{
      name: 'read_file',
      description: 'Read a file',
      parameters: { type: 'object', properties: { path: { type: 'string' } } },
    }])
    assert.deepEqual(wire, [{
      type: 'function',
      function: {
        name: 'read_file',
        description: 'Read a file',
        parameters: { type: 'object', properties: { path: { type: 'string' } } },
      },
    }])
  })

  it('空工具集返回空数组', () => {
    assert.deepEqual(toWireTools([]), [])
  })
})

describe('toWireMessages', () => {

  const body = (wire) => wire[0]?.role === 'system' ? wire.slice(1) : wire

  it('assistant 工具调用回放保留 name 与 arguments', async () => {
    const wire = await toWireMessages({
      provider: 'codebuddy-credits',
      model: 'hy4-preview',
      messages: [{
        id: 'm1',
        role: 'assistant',
        source: { kind: 'model', model: 'hy4-preview' },
        content: [{ type: 'tool-call', id: 'call_1', name: 'read_file', arguments: '{"path":"a.txt"}' }],
      }],
    })
    assert.deepEqual(body(wire), [{
      role: 'assistant',
      content: '',
      tool_calls: [{ id: 'call_1', type: 'function', function: { name: 'read_file', arguments: '{"path":"a.txt"}' } }],
    }])
  })

  it('用户图片块经附件 seam 序列化为 image_url data URL', async () => {
    const ref = { attachmentId: 'sha256:abc', mediaType: 'image/png', bytes: 4, width: 2, height: 2 }
    const wire = await toWireMessages({
      provider: 'codebuddy-credits',
      model: 'glm-5.3-flash',
      messages: [{
        id: 'm1',
        role: 'user',
        source: { kind: 'user' },
        content: [
          { type: 'text', text: '看这张图' },
          { type: 'image', attachment: ref },
        ],
      }],
    }, async (got) => {
      assert.equal(got.attachmentId, 'sha256:abc')
      return { mediaType: 'image/png', data: new Uint8Array([1, 2, 3, 4]) }
    })
    assert.deepEqual(body(wire), [{
      role: 'user',
      content: [
        { type: 'text', text: '看这张图' },
        { type: 'image_url', image_url: { url: 'data:image/png;base64,AQIDBA==' } },
      ],
    }])
  })

  it('未接入附件服务时带图请求以明确错误失败', async () => {
    await assert.rejects(
      toWireMessages({
        provider: 'codebuddy-credits',
        model: 'glm-5.3-flash',
        messages: [{
          id: 'm1',
          role: 'user',
          source: { kind: 'user' },
          content: [{ type: 'image', attachment: { attachmentId: 'sha256:abc', mediaType: 'image/png', bytes: 1, width: 1, height: 1 } }],
        }],
      }),
      /未接入附件服务/,
    )
  })


  it('连续 user 消息应该 合并为一条（文本顺序保持）', async () => {
    const wire = await toWireMessages({
      provider: 'codebuddy-credits',
      model: 'deepseek-v4-flash',
      messages: [
        { id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '这是啥？' }] },
        { id: 'm2', role: 'user', source: { kind: 'plugin' }, content: [{ type: 'text', text: '<system-reminder>工作区规范</system-reminder>' }] },
      ],
    })
    assert.deepEqual(body(wire), [{
      role: 'user',
      content: [
        { type: 'text', text: '这是啥？' },
        { type: 'text', text: '<system-reminder>工作区规范</system-reminder>' },
      ],
    }])
  })

  it('图片后跟其它 user 消息 应该 合并后图片落在最后一条消息里', async () => {
    const wire = await toWireMessages({
      provider: 'codebuddy-credits',
      model: 'deepseek-v4-flash',
      messages: [
        {
          id: 'm1',
          role: 'user',
          source: { kind: 'user' },
          content: [
            { type: 'image', attachment: { attachmentId: 'sha256:abc', mediaType: 'image/png', bytes: 4, width: 2, height: 2 } },
            { type: 'text', text: '这是啥？' },
          ],
        },
        { id: 'm2', role: 'user', source: { kind: 'skill-catalog' }, content: [{ type: 'text', text: '技能目录' }] },
      ],
    }, async () => ({ mediaType: 'image/png', data: new Uint8Array([1, 2, 3, 4]) }))
    assert.equal(body(wire).length, 1)
    assert.equal(body(wire)[0].role, 'user')
    assert.deepEqual(body(wire)[0].content, [
      { type: 'text', text: '这是啥？' },
      { type: 'image_url', image_url: { url: 'data:image/png;base64,AQIDBA==' } },
      { type: 'text', text: '技能目录' },
    ])
  })

  it('工具结果消息 应该 不参与合并（user/tool 交替保持）', async () => {
    const wire = await toWireMessages({
      provider: 'codebuddy-credits',
      model: 'deepseek-v4-flash',
      messages: [
        { id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '跑一下' }] },
        {
          id: 'm2',

          role: 'tool',
          source: { kind: 'tool', callId: 'call_1' },
          toolCallId: 'call_1',
          content: [{ type: 'text', text: '结果' }],
        },
        { id: 'm3', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '继续' }] },
      ],
    })
    assert.deepEqual(body(wire), [
      { role: 'user', content: '跑一下' },
      { role: 'tool', tool_call_id: 'call_1', content: '结果' },
      { role: 'user', content: '继续' },
    ])
  })

  it('developer 消息 应该 以明确错误失败（不静默改写成空 assistant）', async () => {
    await assert.rejects(
      toWireMessages({
        provider: 'codebuddy-credits',
        model: 'deepseek-v4-flash',
        messages: [{
          id: 'm1',
          role: 'developer',
          source: { kind: 'tool-registry' },
          content: [{ type: 'tool-addition', toolName: 'search' }],
        }],
      }),
      /developer/,
    )
  })

  it('被 assistant 隔开的 user 消息 应该 不合并', async () => {
    const wire = await toWireMessages({
      provider: 'codebuddy-credits',
      model: 'deepseek-v4-flash',
      messages: [
        { id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '第一问' }] },
        { id: 'm2', role: 'assistant', source: { kind: 'model', model: 'deepseek-v4-flash' }, content: [{ type: 'text', text: '第一答' }] },
        { id: 'm3', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '第二问' }] },
      ],
    })
    assert.deepEqual(body(wire), [
      { role: 'user', content: '第一问' },
      { role: 'assistant', content: '第一答', tool_calls: undefined },
      { role: 'user', content: '第二问' },
    ])
  })
})

describe('CodeBuddyAdapter.stream', () => {
  it('块终态携带累计全量内容（正文/工具名/参数）+ 请求体工具包信封', async () => {
    const frames = [
      { choices: [{ delta: { role: 'assistant', content: 'Hello' } }] },
      { choices: [{ delta: { content: ' world' } }] },
      { choices: [{ delta: { tool_calls: [{ index: 0, id: 'call_1', function: { name: 'read_file', arguments: '{"p' } }] } }] },
      { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: 'ath":"a.txt"}' } }] } }] },
      { choices: [{ delta: {}, finish_reason: 'tool_calls' }], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15, credit: 0.01 } },
    ]
    const sse = frames.map(frame => 'data: ' + JSON.stringify(frame) + '\n\n').join('') + 'data: [DONE]\n\n'

     let requestBody
    globalThis.fetch = async (url, init) => {
      assert.equal(String(url), `${BASE_URL}/chat/completions`)
      requestBody = JSON.parse(init.body)
      return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
    }

    const adapter = new CodeBuddyAdapter({
      models: () => [],
      resolveApiKey: async () => 'test-key',
      account: () => undefined,
      streamIdleTimeoutMs: 10_000,
    })



    const chunks: StreamChunk[] = []
    try {
      for await (const chunk of adapter.stream({
        provider: 'codebuddy-credits',
        model: 'hy4-preview',
        messages: [],
        tools: [{ name: 'read_file', description: 'Read a file', parameters: { type: 'object' } }],
      }) as unknown as AsyncIterable<StreamChunk>) {
        chunks.push(chunk)
      }
    } finally {
      globalThis.fetch = originalFetch
    }

    assert.deepEqual(requestBody.tools, [{
      type: 'function',
      function: { name: 'read_file', description: 'Read a file', parameters: { type: 'object' } },
    }])

    const textDeltas = chunks.filter(c => c.type === 'text-delta').map(c => c.text)
    assert.deepEqual(textDeltas, ['Hello', ' world'])
    const textEnd = chunks.find((c): c is BlockEndChunk => c.type === 'block-end' && c.index === 1)!
    assert.deepEqual(textEnd.block, { type: 'text', text: 'Hello world' })


    const toolDeltas = chunks.filter(c => c.type === 'tool-call-delta')
    assert.equal(toolDeltas.length, 2)
    assert.equal(toolDeltas[0].name, 'read_file')
    assert.equal(toolDeltas[0].argumentsDelta, '{"p')
    assert.equal('name' in toolDeltas[1], false)
    assert.equal(toolDeltas[1].argumentsDelta, 'ath":"a.txt"}')
    const toolEnd = chunks.find((c): c is BlockEndChunk => c.type === 'block-end' && c.index === 2)!
    assert.deepEqual(toolEnd.block, { type: 'tool-call', id: 'call_1', name: 'read_file', arguments: '{"path":"a.txt"}' })

    const usage = chunks.find(c => c.type === 'usage')!
    assert.equal(usage.usage.inputTokens, 10)
    assert.equal(usage.usage.outputTokens, 5)
    const finish = chunks.find(c => c.type === 'finish')!
    assert.deepEqual(finish.reason, { kind: 'tool-calls' })
  })

  it('usage 帧先于终帧单独到达、终帧重复携带 usage 时，usage 块只发一次', async () => {
    const frames = [
      { choices: [{ delta: { content: 'ok' } }], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15, credit: 0.01 } },
      { choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15, credit: 0.01 } },
    ]
    const sse = frames.map(frame => 'data: ' + JSON.stringify(frame) + '\n\n').join('') + 'data: [DONE]\n\n'
    globalThis.fetch = async () => new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
    const adapter = new CodeBuddyAdapter({
      models: () => [],
      resolveApiKey: async () => 'test-key',
      account: () => undefined,
      streamIdleTimeoutMs: 10_000,
    })
    const chunks: StreamChunk[] = []
    try {
      for await (const chunk of adapter.stream({
        provider: 'codebuddy-credits',
        model: 'hy4-preview',
        messages: [],
        sessionId: 's1',
      }) as unknown as AsyncIterable<StreamChunk>) {
        chunks.push(chunk)
      }
    } finally {
      globalThis.fetch = originalFetch
    }
    assert.equal(chunks.filter(c => c.type === 'usage').length, 1)
  })

  it('终帧之后到达的尾随 usage 帧 应该 不再补发 usage 块', async () => {
    const frames = [
      { choices: [{ delta: { content: 'ok' } }] },
      { choices: [{ delta: {}, finish_reason: 'stop' }] },
      { choices: [], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15, credit: 0.02 } },
    ]
    const sse = frames.map(frame => 'data: ' + JSON.stringify(frame) + '\n\n').join('') + 'data: [DONE]\n\n'
    globalThis.fetch = async () => new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
    const adapter = new CodeBuddyAdapter({
      models: () => [],
      resolveApiKey: async () => 'test-key',
      account: () => undefined,
      streamIdleTimeoutMs: 10_000,
    })
    const chunks: StreamChunk[] = []
    try {
      for await (const chunk of adapter.stream({
        provider: 'codebuddy-credits',
        model: 'hy4-preview',
        messages: [],
        sessionId: 's1',
      }) as unknown as AsyncIterable<StreamChunk>) {
        chunks.push(chunk)
      }
    } finally {
      globalThis.fetch = originalFetch
    }

    assert.equal(chunks.filter(c => c.type === 'usage').length, 0)
    assert.equal(chunks.findIndex(c => c.type === 'finish'), chunks.length - 1)
  })
})

describe('effectiveReasoningEffort（Max 模式档位锁）', () => {
  it('锁开 + 推理模型 → 强制 max（覆盖调用方档位）', () => {
    assert.equal(effectiveReasoningEffort(true, true, 'low'), 'max')
    assert.equal(effectiveReasoningEffort(true, true, undefined), 'max')
    assert.equal(effectiveReasoningEffort(true, true, 'high'), 'max')
  })

  it('锁开 + 非推理模型 → 不发参数（锁对无推理能力模型无影响）', () => {
    assert.equal(effectiveReasoningEffort(true, false, 'low'), 'low')
    assert.equal(effectiveReasoningEffort(true, false, undefined), undefined)
  })

  it('锁关 → 透传调用方档位', () => {
    assert.equal(effectiveReasoningEffort(false, true, 'low'), 'low')
    assert.equal(effectiveReasoningEffort(false, true, 'high'), 'high')
    assert.equal(effectiveReasoningEffort(false, true, undefined), undefined)
    assert.equal(effectiveReasoningEffort(false, false, undefined), undefined)
  })
})

describe('CodeBuddyAdapter Max 模式请求构造', () => {
  const sse = [
    'data: ' + JSON.stringify({ choices: [{ delta: { content: 'ok' } }] }) + '\n\n',
    'data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 1, completion_tokens: 1 } }) + '\n\n',
    'data: [DONE]\n\n',
  ].join('')

  async function captureBody({ maxMode, modelReasoning, effort }) {
     let requestBody
    globalThis.fetch = async (url, init) => {
      requestBody = JSON.parse(init.body)
      return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
    }
    const adapter = new CodeBuddyAdapter({
      models: () => [{
        id: 'm1', name: 'M1', contextWindow: 1000, maxTokens: 100,
        input: ['text'], reasoning: modelReasoning,
      }],
      resolveApiKey: async () => 'test-key',
      account: () => undefined,
      streamIdleTimeoutMs: 10_000,
      maxMode: () => maxMode,
    })
    try {
      for await (const chunk of adapter.stream({
        provider: 'codebuddy-credits',
        model: 'm1',
        messages: [],
        ...(effort === undefined ? {} : { reasoningEffort: effort }),
      })) {
        void chunk
      }
    } finally {
      globalThis.fetch = originalFetch
    }
    return requestBody
  }

  it('锁开 + 推理模型：请求体 reasoning_effort 强制 max（覆盖 low）', async () => {
    const body = await captureBody({ maxMode: true, modelReasoning: true, effort: 'low' })
    assert.equal(body.reasoning_effort, 'max')
  })

  it('锁开 + 非推理模型：不带 reasoning_effort', async () => {
    const body = await captureBody({ maxMode: true, modelReasoning: false, effort: undefined })
    assert.equal('reasoning_effort' in body, false)
  })

  it('锁关：透传调用方档位；未给档位不带参数', async () => {
    const body = await captureBody({ maxMode: false, modelReasoning: true, effort: 'high' })
    assert.equal(body.reasoning_effort, 'high')
    const bare = await captureBody({ maxMode: false, modelReasoning: true, effort: undefined })
    assert.equal('reasoning_effort' in bare, false)
  })
})

describe('parseSseLine / mapFinish / mapUsage', () => {
  it('parseSseLine 跳过注释与非 data 行，[DONE] 返回 undefined', () => {
    assert.equal(parseSseLine(''), undefined)
    assert.equal(parseSseLine('data: [DONE]'), undefined)
    assert.equal(parseSseLine('{bad json'), undefined)
    assert.deepEqual(parseSseLine('data: {"a":1}'), { a: 1 })
  })

  it('mapFinish 识别 tool_calls 与 stop', () => {
    assert.deepEqual(mapFinish('tool_calls'), { kind: 'tool-calls' })
    assert.deepEqual(mapFinish('stop'), { kind: 'stop' })
    assert.equal(mapFinish('bogus'), undefined)
  })

  it('mapUsage 缓存命中从 input 剔除并提取 credit', () => {
    const { tokens, credit } = mapUsage({ prompt_tokens: 100, completion_tokens: 40, prompt_cache_hit_tokens: 30, credit: 0.5 })
    assert.equal(tokens.inputTokens, 70)
    assert.equal(tokens.outputTokens, 40)
    assert.equal(tokens.cacheReadTokens, 30)
    assert.equal(credit, 0.5)
  })
})

describe('CodeBuddyAdapter「自适应 API 拦截」阶梯（11128 有界降级）', () => {
  const OK_SSE = [
    'data: ' + JSON.stringify({ choices: [{ delta: { content: 'ok' } }] }) + '\n\n',
    'data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 1, completion_tokens: 1 } }) + '\n\n',
    'data: [DONE]\n\n',
  ].join('')
  const REJECTION_BODY = JSON.stringify({ code: 11128, msg: 'Illegal API invocation from an unapproved channel' })
  const SYSTEM = [
    'You are an AI agent powered by DeepSeek Harness.',
    'Tokens prefixed with @ are paths the user explicitly referenced. @"" quotes a path containing spaces.',
    'Keep this line verbatim.',
  ].join('\n')

  const reject = () => new Response(REJECTION_BODY, { status: 400, headers: { 'content-type': 'application/json' } })
  const ok = () => new Response(OK_SSE, { status: 200, headers: { 'content-type': 'text/event-stream' } })
  const otherError = () => new Response(
    JSON.stringify({ code: 10081, msg: 'ip not in whitelist' }),
    { status: 400, headers: { 'content-type': 'application/json' } },
  )


  function stubFetch(factories) {
    const bodies: Array<{ messages: Array<{ content: unknown }> }> = []
    globalThis.fetch = async (_url, init) => {
      bodies.push(JSON.parse(init.body))
      const factory = factories[Math.min(bodies.length - 1, factories.length - 1)]
      return factory()
    }
    return bodies
  }

  function makeAdapter(extra = {}) {
    return new CodeBuddyAdapter({
      models: () => [],
      resolveApiKey: async () => 'test-key',
      account: () => undefined,
      streamIdleTimeoutMs: 10_000,
      ...extra,
    })
  }


  async function drain(adapter, system = SYSTEM) {
    const chunks: StreamChunk[] = []
    for await (const chunk of adapter.stream({
      provider: 'codebuddy-credits',
      model: 'hy4-preview',
      system,
      messages: [],
    })) {
      chunks.push(chunk)
    }
    return chunks
  }

  it('阶梯组成：默认字符 → 候选池其余 → strip 兜底', () => {
    assert.deepEqual(ADAPTIVE_RUNGS.map(rung => rung.id), ['cgj', 'marker-180B', 'marker-180D', 'strip'])
  })

  it('第一次 11128、第二次 200：换候选字符重试并正常出流', async () => {
    const bodies = stubFetch([reject, ok])
    try {
      const chunks = await drain(makeAdapter())
      assert.equal(bodies.length, 2, '应重试一次')
      assert.ok(String(bodies[0].messages[0].content).includes('You' + NEUTRALIZER_MARKERS[0]), '首格用默认字符')
      assert.ok(String(bodies[1].messages[0].content).includes('You' + NEUTRALIZER_MARKERS[1]), '次格换候选字符')
      assert.equal(chunks.filter(chunk => chunk.type === 'text-delta').length, 1)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('成功格会被记住：下一个流只发一次请求、直接用该格变换', async () => {
    const bodies = stubFetch([reject, ok, ok])
    try {
      const adapter = makeAdapter()
      await drain(adapter)
      const before = bodies.length
      await drain(adapter)
      assert.equal(bodies.length, before + 1, '第二个流只发一次')
      assert.equal(bodies[1].messages[0].content, bodies[before].messages[0].content, '复用成功格变换')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('非 11128 错误不重试（IP 白名单等原样透传）', async () => {
    const bodies = stubFetch([otherError, ok])
    try {
      await assert.rejects(drain(makeAdapter()), (error) => {
        assert.ok(isHarnessError(error))
        assert.equal(error.code, 'PROVIDER')
        assert.match(error.message, /ip not in whitelist/u)
        return true
      })
      assert.equal(bodies.length, 1)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('阶梯用尽：四格全拒后报明确错误（不无限重试）', async () => {
    const bodies = stubFetch([reject])
    try {
      await assert.rejects(drain(makeAdapter()), (error) => {
        assert.ok(isHarnessError(error))
        assert.equal(error.code, 'PROVIDER', '降级用尽仍抛 PROVIDER，不进入 DSH 自动重试')
        assert.match(error.message, /Illegal API invocation/u)
        assert.match(error.message, /已尝试自动降级/u)
        return true
      })
      assert.equal(bodies.length, ADAPTIVE_RUNGS.length)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('strip 兜底：前三格 11128、第四格 200 → 请求体已删除身份句与 @ 段', async () => {
    const bodies = stubFetch([reject, reject, reject, ok])
    try {
      await drain(makeAdapter())
      assert.equal(bodies.length, 4)
      const sent = String(bodies[3].messages[0].content)
      assert.ok(!sent.includes('You are an AI agent'))
      assert.ok(!sent.includes('@'))
      assert.ok(sent.includes('Keep this line verbatim.'))
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('开关关闭：只发一次请求、错误原样透传（回到旧行为）', async () => {
    const bodies = stubFetch([reject, ok])
    try {
      await assert.rejects(drain(makeAdapter({ autoAdapt: () => false })), (error) => {
        assert.ok(isHarnessError(error))
        assert.equal(error.code, 'PROVIDER')
        assert.match(error.message, /Illegal API invocation/u)
        assert.ok(!error.message.includes('已尝试自动降级'))
        return true
      })
      assert.equal(bodies.length, 1)
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})

describe('CodeBuddyAdapter 上游 HTTP 拒绝：失败码归类与上游说明', () => {
  const SYSTEM = 'You are an AI agent powered by DeepSeek Harness.'
  const API_KEY = 'test-key'

  function makeAdapter() {
    return new CodeBuddyAdapter({
      models: () => [],
      resolveApiKey: async () => API_KEY,
      account: () => undefined,
      streamIdleTimeoutMs: 10_000,
    })
  }

  async function upstreamFailure(body: () => Response) {
    let requests = 0
    globalThis.fetch = async () => {
      requests += 1
      return body()
    }
    try {
      try {
        for await (const chunk of makeAdapter().stream({ provider: 'codebuddy-credits', model: 'hy4-preview', system: SYSTEM, messages: [] })) void chunk
      } catch (error) {
        assert.ok(error instanceof LlmError)
        return { error, requests, status: error.failure.status }
      }
      throw new Error('应当被上游拒绝')
    } finally {
      globalThis.fetch = originalFetch
    }
  }

  it('429 空响应体 → RATE_LIMIT，消息写明上游未返回说明且不含凭据', async () => {
    const { error, requests } = await upstreamFailure(() => new Response('', { status: 429 }))
    assert.equal(error.code, 'RATE_LIMIT')
    assert.equal(error.message, 'CodeBuddy 请求失败（HTTP 429）：上游未返回说明')
    assert.ok(!error.message.includes(API_KEY), '错误消息不得包含凭据')
    assert.equal(requests, 1, '429 不走 11128 降级阶梯')
  })

  it('429 非 JSON 响应体 → RATE_LIMIT，消息带上游摘录', async () => {
    const { error } = await upstreamFailure(() => new Response('<html>too many\nrequests</html>', { status: 429 }))
    assert.equal(error.code, 'RATE_LIMIT')
    assert.equal(error.message, 'CodeBuddy 请求失败（HTTP 429）：<html>too many requests</html>')
  })

  it('429 JSON { msg } → RATE_LIMIT，消息保持现有文案', async () => {
    const { error, status } = await upstreamFailure(() => new Response(JSON.stringify({ msg: 'rate limited' }), { status: 429 }))
    assert.equal(error.code, 'RATE_LIMIT')
    assert.equal(status, 429)
    assert.equal(error.message, 'CodeBuddy 请求被拒（HTTP 429）：rate limited')
  })

  for (const status of [500, 502, 503]) {
    it(`${status} → SERVER`, async () => {
      const { error, requests } = await upstreamFailure(() => new Response('', { status }))
      assert.equal(error.code, 'SERVER')
      assert.equal(requests, 1)
    })
  }

  for (const status of [400, 401, 403]) {
    it(`${status} → 仍是 PROVIDER`, async () => {
      const { error, requests } = await upstreamFailure(() => new Response('', { status }))
      assert.equal(error.code, 'PROVIDER')
      assert.equal(requests, 1)
    })
  }
})

describe('CodeBuddyAdapter 图片能力预检与上游错误文案', () => {
  const IMAGE = { attachmentId: 'sha256:abc', mediaType: 'image/png', bytes: 4, width: 2, height: 2 }

  const factsOf = (input) => [{ id: 'm', name: 'M', contextWindow: 1000, maxTokens: 100, input, reasoning: false }]
  const imageMessages = [{ id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'image', attachment: IMAGE }] }]
  const textMessages = [{ id: 'm1', role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: 'hi' }] }]
  const OK_SSE = [
    'data: ' + JSON.stringify({ choices: [{ delta: { content: 'ok' } }] }) + '\n\n',
    'data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 1, completion_tokens: 1 } }) + '\n\n',
  ].join('')

  interface WireContentPart {
    type: string
  }

  interface WireRequestBody {
    messages: Array<{ role: string; content: string | WireContentPart[] }>
  }


  function stubFetch(factory) {
    const state: { calls: number; body: WireRequestBody | undefined } = { calls: 0, body: undefined }
    globalThis.fetch = async (_url, init) => {
      state.calls += 1
      state.body = JSON.parse(init.body)
      return factory(state.body)
    }
    return state
  }

  function makeAdapter(models, extra = {}) {
    return new CodeBuddyAdapter({
      models: () => models,
      resolveApiKey: async () => 'test-key',
      account: () => undefined,
      streamIdleTimeoutMs: 1_000,
      readImage: async () => ({ mediaType: 'image/png', data: new Uint8Array([1, 2, 3, 4]) }),
      ...extra,
    })
  }


  async function drain(adapter, messages) {
    for await (const chunk of adapter.stream({ provider: 'codebuddy-credits', model: 'm', system: 'sys', messages })) void chunk
  }

  it('纯文本模型 + 图片：直接报「不支持图片输入」，不发上游请求', async () => {
    const state = stubFetch(() => new Response(OK_SSE, { status: 200 }))
    try {
      await assert.rejects(drain(makeAdapter(factsOf(['text'])), imageMessages), /模型 "m" 不支持图片输入/u)
      assert.equal(state.calls, 0, '能力预检失败不得打上游')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('模型事实未加载 + 图片：明确报「无法确认」，不发上游请求', async () => {
    const state = stubFetch(() => new Response(OK_SSE, { status: 200 }))
    try {
      await assert.rejects(drain(makeAdapter([]), imageMessages), /无法确认模型 "m" 是否支持图片输入/u)
      assert.equal(state.calls, 0, '事实未知时不得把图片发给上游')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('视觉模型 + 图片：照常发送 image_url', async () => {
    const state = stubFetch(() => new Response(OK_SSE, { status: 200 }))
    try {
      await drain(makeAdapter(factsOf(['text', 'image'])), imageMessages)
      const body = state.body as WireRequestBody
      const users = body.messages.filter((message) => message.role === 'user')
      const lastContent = users.at(-1)?.content
      assert.ok(Array.isArray(lastContent) && lastContent.some((part) => part.type === 'image_url'), '图片必须以 image_url 发出')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('带图请求被 400 拒绝：追加「模型可能不支持图片输入」提示', async () => {
    stubFetch(() => new Response(
      JSON.stringify({ code: 400, msg: 'the request parameters were rejected by the model provider' }),
      { status: 400, headers: { 'content-type': 'application/json' } },
    ))
    try {
      await assert.rejects(drain(makeAdapter(factsOf(['text', 'image'])), imageMessages), (error) => {
        const message = error instanceof Error ? error.message : String(error)
        assert.match(message, /the request parameters were rejected by the model provider/u)
        assert.match(message, /该模型可能不支持图片输入/u)
        return true
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('不带图的 400 不追加图片提示', async () => {
    stubFetch(() => new Response(
      JSON.stringify({ code: 10081, msg: 'ip not in whitelist' }),
      { status: 400, headers: { 'content-type': 'application/json' } },
    ))
    try {
      await assert.rejects(drain(makeAdapter(factsOf(['text'])), textMessages), (error) => {
        const message = error instanceof Error ? error.message : String(error)
        assert.match(message, /ip not in whitelist/u)
        assert.ok(!message.includes('图片'), '无图请求不得追加图片提示')
        return true
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('SSE 错误帧（OpenAI 方言）：透出上游文案，不吞成「结束前中断」', async () => {
    const body = 'data: ' + JSON.stringify({ error: { message: 'image input is not supported by this model' } }) + '\n\n'
    stubFetch(() => new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } }))
    try {
      await assert.rejects(drain(makeAdapter(factsOf(['text', 'image'])), textMessages), /image input is not supported by this model/u)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('SSE 错误帧（CodeBuddy 方言 {code,msg}）：同样透出文案', async () => {
    const body = 'data: ' + JSON.stringify({ code: 400, msg: '模型不支持图片' }) + '\n\n'
    stubFetch(() => new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } }))
    try {
      await assert.rejects(drain(makeAdapter(factsOf(['text', 'image'])), textMessages), /模型不支持图片/u)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('带图且事实为空：先等目录落定（有上限）再判定，落定后照常发图', async () => {
    let loaded = false
    const state = stubFetch(() => new Response(OK_SSE, { status: 200 }))
    try {
      const adapter = new CodeBuddyAdapter({
        models: () => loaded ? factsOf(['text', 'image']) : [],
        awaitModels: async () => { loaded = true },
        resolveApiKey: async () => 'test-key',
        account: () => undefined,
        streamIdleTimeoutMs: 1_000,
        readImage: async () => ({ mediaType: 'image/png', data: new Uint8Array([1, 2, 3, 4]) }),
      })
      await drain(adapter, imageMessages)
      assert.equal(state.calls, 1, '目录落定后应按视觉模型正常请求')
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
