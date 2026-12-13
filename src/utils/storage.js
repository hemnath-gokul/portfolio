// Remembers a visitor's choices. Browsers can block storage, so nothing may depend on it.
export function load(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The choice still applies until the page is closed.
  }
}
