export const zh = {
  'selection.failed': '存到便签失败：{message}',
  'selection.save': '存到便签',
  'selection.saved': '已存到便签',
  'selection.saving': '保存中…',
  'selection.tooLong': '选区超过 20000 字符，无法存到便签',
} as const

export const en = {
  'selection.failed': 'Could not save to a note: {message}',
  'selection.save': 'Save to note',
  'selection.saved': 'Saved to notes',
  'selection.saving': 'Saving…',
  'selection.tooLong': 'The selection exceeds 20,000 characters and cannot be saved as a note',
} satisfies Record<keyof typeof zh, string>
