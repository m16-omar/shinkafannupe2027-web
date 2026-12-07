import { useEffect } from 'react'
import { SITE } from '../config'

/** Sets the browser tab title for a page. */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.candidate} for Governor, Niger State`
  }, [title])
}
