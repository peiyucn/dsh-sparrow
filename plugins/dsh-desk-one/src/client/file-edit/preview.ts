import type { NotebookField } from '../../notebook-contract.js'


export interface PreviewDocument {
  readonly fields: readonly NotebookField[]
  readonly body: string
}

export function isMarkdownPath(path: string): boolean {
  return /\.(?:md|markdown)$/iu.test(path)
}

function unquote(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length >= 2) {
    const first = trimmed.charAt(0)
    const last = trimmed.charAt(trimmed.length - 1)
    if ((first === '"' && last === '"') || (first === '\'' && last === '\'')) return trimmed.slice(1, -1)
  }
  return trimmed
}

export function previewDocument(raw: string, path: string): PreviewDocument {
  const text = raw.replace(/\r\n/g, '\n')
  if (!isMarkdownPath(path) || !text.startsWith('---\n')) return { fields: [], body: text }
  const end = text.indexOf('\n---\n', 3)
  if (end < 0) return { fields: [], body: text }
  const fields: NotebookField[] = []
  for (const line of text.slice(4, end).split('\n')) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/u.exec(line)
    if (match === null) continue
    fields.push({ name: match[1] ?? '', value: unquote(match[2] ?? '') })
  }
  return { fields, body: text.slice(end + 5) }
}
