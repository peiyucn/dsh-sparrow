import { useMemo, type ReactElement, type RefObject, type UIEventHandler } from 'react'
import { MarkdownText } from '@deepseek-ai/dsh-client-ui-primitives'
import type { MarkdownLabels, MarkdownPathImages } from '@deepseek-ai/dsh-client-ui-primitives'
import type { DeskTranslator } from '../app/types.js'
import { noteImageUrl } from '../notebook/review/path-images.js'
import { previewDocument } from './preview.js'


export function EditMarkdownPreview(props: {
  readonly t: DeskTranslator
  readonly text: string
  readonly absolutePath: string
  readonly containerRef: RefObject<HTMLDivElement | null>
  readonly onScroll?: UIEventHandler<HTMLDivElement>
}): ReactElement {
  const { t, text, absolutePath, containerRef, onScroll } = props
  const rendered = useMemo(() => previewDocument(text, absolutePath), [text, absolutePath])
  const pathImages = useMemo<MarkdownPathImages>(() => ({
    resolve: value => noteImageUrl(document.baseURI, absolutePath, value),
  }), [absolutePath])
  const labels = useMemo<MarkdownLabels>(() => ({
    code: { copyLabel: t('review.copy'), copiedLabel: t('review.copied') },
    footnotes: t('review.footnotes'),
  }), [t])
  return (
    <div
      ref={containerRef}
      className="dsh-desk-edit-preview"
      role="region"
      aria-label={t('edit.previewLabel')}
      onScroll={onScroll}
    >
      {rendered.fields.length === 0 ? null : (
        <dl className="dsh-desk-edit-preview-frontmatter" aria-label={t('review.frontmatter')}>
          {rendered.fields.map(field => (
            <div key={field.name} className="dsh-desk-edit-preview-field">
              <dt>{field.name}</dt>
              <dd>{field.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="dsh-desk-edit-preview-markdown">
        <MarkdownText text={rendered.body} labels={labels} pathImages={pathImages} omitHtml />
      </div>
    </div>
  )
}
