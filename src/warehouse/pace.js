// Decides when the 3D view is too slow for the device. The scene is only drawn while the
// visitor scrolls, so the time between two draws says nothing about speed. `frame` must be the
// time from a draw to the very next animation frame.
const SLOW = 34
const PAUSED = 200 // The tab was hidden, or something else blocked the page.
const PATIENCE = 25

export function createPace(onSlow) {
  let slow = 0
  return (frame) => {
    if (frame >= PAUSED) return
    // Quick frames win back trust, so a few slow ones spread over a long visit change nothing.
    slow = frame > SLOW ? slow + 1 : Math.max(0, slow - 1)
    if (slow <= PATIENCE) return
    slow = 0
    onSlow()
  }
}
