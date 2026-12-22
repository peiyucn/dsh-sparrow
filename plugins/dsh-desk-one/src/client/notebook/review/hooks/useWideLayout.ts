import { useLayoutEffect, useState } from 'react'


export const ANNOTATION_SIDEBAR_MIN_PX = 920
export const ANNOTATION_SIDEBAR_WIDTH_PX = 272
export const OUTLINE_SIDEBAR_MIN_PX = 1180
export const OUTLINE_SIDEBAR_WIDTH_PX = 200


export function isWideAnnotationLayout(width: number): boolean {
  return width >= ANNOTATION_SIDEBAR_MIN_PX
}


export function isWideOutlineLayout(width: number): boolean {
  return width >= OUTLINE_SIDEBAR_MIN_PX
}


export function useWideLayout(element: HTMLElement | null, minWidth = ANNOTATION_SIDEBAR_MIN_PX): boolean {
  const [wide, setWide] = useState(false)

  useLayoutEffect(() => {
    if (element === null) return
    const read = (): void => { setWide(element.clientWidth >= minWidth) }
    read()
    const resize = new ResizeObserver(read)
    resize.observe(element)
    return () => { resize.disconnect() }
  }, [element, minWidth])

  return wide
}
