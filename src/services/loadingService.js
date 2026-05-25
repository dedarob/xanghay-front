const listeners = new Set();
let activeRequests = 0;

function notify() {
  const isLoading = activeRequests > 0;
  listeners.forEach((listener) => listener(isLoading));
}

export function isLoading() {
  return activeRequests > 0;
}

export function subscribeLoadingChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function incrementLoading() {
  activeRequests += 1;
  notify();
}

export function decrementLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  notify();
}
