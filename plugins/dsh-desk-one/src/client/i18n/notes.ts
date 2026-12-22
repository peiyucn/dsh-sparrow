

export const zh = {
  'note.created': '创建于',
  'note.placeholder': '写点什么…',
  'note.quote': '引用到对话',
  'note.quoteEmpty': '便签是空的，先写点内容再引用',
  'note.quoteCreateFailed': '新建对话失败，请稍后再试',
  'note.quoteUnavailable': '当前对话暂时不能接收引用',
  'trash.empty': '垃圾桶是空的',
  'trash.full': '垃圾桶满了，请先清空一下吧。',
  'trash.title': '垃圾桶',
  'trash.total': '共 {count} 个便签',
  'wall.askDesk': '「帮我记一条便签…」',
  'wall.full': '便签太多了，请先清理一下吧。',
  'wall.tip': '双击空白处新建便签',
  'wall.tipAlt': '或点击顶栏「+便签」，也可以直接对我说',
} as const


export const en = {
  'note.created': 'Created',
  'note.placeholder': 'Write something…',
  'note.quote': 'Quote to chat',
  'note.quoteEmpty': 'This note is empty — write something first',
  'note.quoteCreateFailed': 'Could not start a new conversation — try again',
  'note.quoteUnavailable': 'The conversation cannot accept a quote right now',
  'trash.empty': 'The trash is empty',
  'trash.full': 'The trash is full — empty it first.',
  'trash.title': 'Trash',
  'trash.total': '{count} notes in total',
  'wall.askDesk': '"Note this down: …"',
  'wall.full': 'Too many notes — clear some of them first.',
  'wall.tip': 'Double-click empty space',
  'wall.tipAlt': 'or click "+ Note" in the top bar, or just tell me',
} satisfies Record<keyof typeof zh, string>
