import * as React from "react"

type Opener = React.MutableRefObject<HTMLElement | null>

export function OpenerMarker({ opener }: { opener: Opener }) {
  React.useState(() => {
    const element = document.activeElement as HTMLElement | null
    const menu = element?.closest('[role="menu"]')
    opener.current = menu ? document.getElementById(menu.getAttribute("aria-labelledby") ?? "") : element
    return null
  })
  return null
}

export function focusContent(event: Event) {
  event.preventDefault()
  ;(event.target as HTMLElement | null)?.focus({ preventScroll: true })
}

export function returnFocus(opener: Opener) {
  if (opener.current?.isConnected) opener.current.focus({ preventScroll: true })
}
