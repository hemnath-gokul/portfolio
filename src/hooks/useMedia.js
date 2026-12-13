import { useCallback, useSyncExternalStore } from 'react'

// Follows a media query, such as the system color scheme.
export function useMedia(query) {
  const subscribe = useCallback(
    (onChange) => {
      const media = matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches)
}
