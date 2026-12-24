

import type { Context } from '@deepseek-ai/cordis'


const CONTENT = `# Desk One（同桌）操作指南

Desk One 是用户的「一张办公桌」，同一份对象存在面板里，工具与界面读写同一批数据。

## 对象

- **便签 note**：墙上的一张便签，适合随手记、想法、提醒；标题可选，正文 Markdown。
- **任务 task**：任务板上的卡片，有泳道状态（todo / doing / done）、可选截止日期、可归入分组；"完成"用 desk_task_complete 或 status=done。
- **分组 group**：任务板某一泳道内的一层分组；整组移动会把组内卡片一起换泳道；只有 done 泳道的分组能归档。
- **日程 schedule**：外部日历的只读镜像，不能写回外部日历；sync 只是重新拉取。
- **笔记页 page / 批注**：文件系统里的笔记与批注对象，不是 Desk 节点；Desk 只提供只读检索 desk_page_list，AI 用文件工具读 / 改稿，批注由用户在界面里做。工作区由用户在面板顶栏链接或切换，没有对应的写工具。

## 选哪个对象

- 有时限、要跟进、有完成状态 → 任务（不要用便签代替待办）。
- 随手记、想法、不需要跟进 → 便签。
- 成篇内容、要长期维护 → 笔记页（用 desk_page_list 检索，用文件工具读/改，不用 Desk 写工具）。
- 只是想看看外部日历 → 日程只读工具。

## 新会话任务捕获

- 只在用户新会话的第一条实质性请求判断：任务性质 = 要求产出 / 修改 / 验证 / 协调 / 接手一个可验收的落地结果，结果超出一次解释；包括代码 / 文件 / 配置 / 数据 / 文档修改、交付物、验收、多步跟进。纯问答、解释、只读且无后续的请求不问；subagent 会话、本会话已有任务关联时不问。也不要先建任务再问。
- 如果第一句只是上下文，看第一条实质性请求；会话后来明显进入多步工作且尚未捕获，可补问一次。用户拒绝后本会话不再提。
- 问之前先调用 desk_task_list 并传 linked_to_current_session: true，确认本会话是否已挂任务；已挂就不问。
- 用户同意新建后再调用 desk_task_add：状态按实际进度选择——已经开始做传 doing，尚未开始才用 todo；标题从用户原话提炼（用户改名就按新名），body 只写一句来源 / 目标。在当前会话里调用时宿主会自动把本会话挂上，不用传 link_current_session（传 false 可跳过）。
- 已有任务但没挂本会话：先问是否补挂到那张卡；同意后 desk_task_update 传当前 revision，宿主会自动把本会话挂上（传 link_current_session: false 可跳过）；若任务还在 todo 且工作已经开始，同次传 status: 'doing' 并告知用户；不要新建重复卡。本会话里之前建过但没挂的任务同样按这个流程处理。
- 任务挂错 / 挂了不可用会话：先 desk_task_list 读 sessionIds 和 revision，再用 desk_task_update 传 unlink_session_ids（指定 id）或 unlink_current_session（本会话）解绑；不要重建任务，也不要直接改存储。
- 常驻 system prompt 会给出同一套触发规则；工具结果与用户的明确要求优先。

## 关联任务状态维护

- 已有本会话关联的任务后不再询问是否建卡，但继续维护它的状态：开始或恢复实际工作时设为 \`doing\`；工作仍需继续或受阻时保持 \`doing\`；只有结果已交付且必要验证完成才设为 \`done\`。状态维护不需要用户重新同意。
- 已完成任务若又发现新问题或需要继续修改，应复用原任务并把状态改回 \`doing\`（未存档用 \`desk_task_update\`；已存档先用 \`desk_task_archive\` 的 \`archived:false\` 恢复），不要让它留在 \`done\`，也不要新建重复卡。后续再次完成并验证后，再标为 \`done\`。
- 在最终答复前调用 \`desk_task_list\`（\`linked_to_current_session=true\`）核对本会话关联任务；状态、标题或描述过时，用当前 revision 调用 \`desk_task_update\` / \`desk_task_complete\`，未变化的任务不重写。
- 状态只按实际进展更新，不因会话 running / idle 自动改写；不代表用户同意新的关联或新建任务。

## 工具

- 便签：desk_note_list → desk_note_add（新建）/ desk_note_update（改）/ desk_note_delete（不可恢复）。
- 任务：desk_task_list → desk_task_add（新建；可传 link_current_session 挂当前会话）/ desk_task_update（改标题正文泳道截止排序分组；可传 link_current_session 补挂本会话，或 unlink_session_ids / unlink_current_session 解绑）/ desk_task_complete（完成）/ desk_task_archive（仅完成列，存档或恢复）/ desk_task_delete（永久删除卡片，不删关联会话）。
- 分组：desk_group_list → desk_group_add（新建）/ desk_group_update（改名排序）/ desk_group_move（整组换泳道）/ desk_group_archive（存档或恢复）/ desk_group_delete（删除已归档分组会连卡片一起删）。
- 日程：desk_schedule_list / desk_schedule_sync / desk_schedule_connections（全部只读）。
- 笔记批注（笔记页）：desk_page_list（只读检索标题 / 路径 / 标签 / 缺元数据 / 空笔记，返回相对 root 的路径；root 是当前链接工作区的绝对路径）；读正文、改稿仍用文件工具，不要用 Desk 工具写笔记；链接 / 切换工作区由用户在面板顶栏操作。

## 规则

1. 更新 / 完成 / 存档 / 移动任何已有对象前：先 list 拿 id 和 revision，再把该 revision 作为 expected_revision 传入。报 revision 冲突就重新 list 再改。
2. 同一泳道内分组名唯一；建分组前先 list 查重，能复用就不要新建。
3. 任务归组时，分组泳道必须与 task.status 一致。
4. 删除 / 存档影响多个对象（分组存档连带卡片、删除已归档分组连卡片删除）：先向用户确认再执行。
5. 日程只读：不要声称能修改或写回外部日历。
6. 笔记的批注草稿 / 批注记录由人操作，不要用工具代劳；需要改笔记内容时用文件工具。
7. 只有完成列的任务才能 archive；未完成任务先 complete 或移动到完成列，不要直接存档。
8. 解绑会话只删关联，不删会话本身；用 unlink_session_ids / unlink_current_session，传完整 id，任一 id 未关联会整体失败。
9. 删除任务卡不可恢复；只在用户明确要求删除时用 desk_task_delete，带 list 返回的 revision。`


export const DESK_ONE_SKILL = {
  name: 'desk-one',
  description: 'Operate the user\'s Desk One (同桌): notes wall (便签), task board (任务 / 分组), the read-only schedule mirror, and the read-only page search for the linked notebook (笔记批注). Covers object choice, new-conversation task capture, workspace linking rules, the list→revision→update flow, and archive/delete consequences.',
  whenToUse: 'Use when the user asks to add, find, update, complete, archive or delete 便签/notes, 任务/tasks or task groups, asks about the notes wall, task board, Desk One, its schedule tab, or the linked notebook pages / annotations.',
  source: 'bundled',
  invocation: { modelInvocable: true, userInvocable: true },
  content: CONTENT,
} as const


export function installDeskSkill(ctx: Context): void {

  if (typeof ctx.inject !== 'function') return
  ctx.inject(['skills'], (scoped) => {
    const skills = (scoped as unknown as {
      get(name: string): { register(skill: typeof DESK_ONE_SKILL): () => void } | undefined
    }).get('skills')
    if (skills === undefined) return
    scoped.effect(() => skills.register(DESK_ONE_SKILL), 'dsh-desk-one: operating guide skill')
  })
}
