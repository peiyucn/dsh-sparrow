

import { useEffect, useMemo, useRef, type MouseEvent, type ReactElement, type ReactNode, type RefObject } from 'react'
import { MarkdownText } from '@deepseek-ai/dsh-client-ui-primitives'
import type { MarkdownLabels, MarkdownPathImages } from '@deepseek-ai/dsh-client-ui-primitives'
import type { NotebookPageResponse } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { OVERLAY_SELECTOR } from '../inline-anchor.js'
import { noteImageUrl } from '../path-images.js'


export function ReviewDocumentView(props: {
  readonly t: DeskTranslator
  readonly page: NotebookPageResponse
  readonly markdownLabels: MarkdownLabels
  readonly documentPath: string | undefined
  readonly containerRef?: RefObject<HTMLDivElement | null>
  readonly onMouseUp?: (event: MouseEvent<HTMLDivElement>) => void
  readonly onRootChange?: (element: HTMLDivElement | null) => void
  readonly children?: ReactNode
}): ReactElement {
  const { t, page, markdownLabels, documentPath, containerRef, onRootChange } = props
  const pathImages = useMemo<MarkdownPathImages>(() => ({
    resolve: value => noteImageUrl(document.baseURI, documentPath, value),
  }), [documentPath])
  const localRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const element = localRef.current
    if (containerRef !== undefined) containerRef.current = element
    onRootChange?.(element)
    return () => {
      if (containerRef !== undefined && containerRef.current === element) containerRef.current = null
      onRootChange?.(null)
    }
  }, [containerRef, onRootChange])
  const handleMouseUp = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target instanceof Element && event.target.closest(OVERLAY_SELECTOR) !== null) return
    props.onMouseUp?.(event)
  }
  return (
    <div ref={localRef} className="dsh-desk-review-rendered" onMouseUp={handleMouseUp}>
      {page.fields.length === 0 ? null : (
        <dl className="dsh-desk-review-frontmatter" aria-label={t('review.frontmatter')}>
          {page.fields.map(field => (
            <div key={field.name} className="dsh-desk-review-field">
              <dt>{field.name}</dt>
              <dd>{field.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="dsh-desk-review-markdown">
        <MarkdownText text={page.body} labels={markdownLabels} pathImages={pathImages} omitHtml />
      </div>
      {props.children}
    </div>
  )
}
