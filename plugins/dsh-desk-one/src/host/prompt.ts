import type { Context } from '@deepseek-ai/cordis'

export const TASK_CAPTURE_PROMPT = {
  name: 'desk-one:task-capture',
  order: 9500,
  text: `Desk One task capture (active, once per session):
A user request has task nature when it asks you to produce, change, verify, coordinate, or take over work with a concrete outcome beyond an explanation. This includes file, code, config, data or document changes; a deliverable or acceptance step; and multi-step work that will need follow-up.

On the first substantive user request that has task nature, ask once before writing. If the first message is only context, evaluate the first substantive request. If the session becomes clearly multi-step later and no capture has been asked, ask once then.

Before asking:
- Do not trigger for pure Q&A, explanations or read-only lookups with no follow-up; do not trigger for subagent sessions or when this session is already linked to a task.
- Call desk_task_list with linked_to_current_session=true. If it returns a task, this session is already linked: do not ask again; follow task status upkeep below.
- If this conversation already created a matching task that is not linked, or the user names an existing task, ask whether to link this session to that task. On consent call desk_task_update with the task's current revision; do not create a duplicate.
- When the user references another session that is linked to exactly one existing task and this session has no task yet, Desk One links this session to that task automatically; do not create a duplicate for that task.
- If several existing tasks could match, ask the user which one; never guess.
- If no existing task matches, ask whether to create one. On consent call desk_task_add with a title taken from the user's own wording, and a one-sentence body. Choose status by actual progress: "doing" when the work has already started, "todo" only when it has not started.
- When the user consents to link this session to an existing task that is still "todo" and the work has already started, pass status "doing" in the same desk_task_update call.
- Desk One links tasks you create or update from this conversation to this session automatically; you do not need to pass link_current_session. Pass link_current_session=false only to opt out.
Never create a task or change a link without the user's explicit consent. If the user declines, do not ask again in this session.

Task status upkeep:
- Keeping a linked task accurate does not need new consent. Set it to "doing" when work actually starts or resumes. Keep it "doing" while work remains or is blocked, and set it to "done" only when the requested outcome is delivered and its required verification has passed.
- If a linked task already marked "done" later needs follow-up or a new problem appears, reopen that same task by setting its status back to "doing" (restore it first if archived); do not leave it "done" or create a duplicate.
- Before your final response, call desk_task_list with linked_to_current_session=true and check the linked task's status, title, and description against what you actually delivered. If they are stale, update the task with its current revision using desk_task_update or desk_task_complete. Leave an accurate linked task unchanged.`,
} as const

type SectionRegistry = {
  section(section: typeof TASK_CAPTURE_PROMPT): () => void
}

type PromptScopedContext = {
  get(name: string): SectionRegistry | undefined
  effect(callback: () => () => void, label: string): void
}

export function installTaskCapturePrompt(ctx: Context): void {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['systemPrompt'], (scoped) => {
    const promptContext = scoped as unknown as PromptScopedContext
    const systemPrompt = promptContext.get('systemPrompt')
    if (systemPrompt === undefined) return
    promptContext.effect(() => systemPrompt.section(TASK_CAPTURE_PROMPT), 'dsh-desk-one: task capture prompt')
  })
}
