/**
 * Native bridge adapter for the Liquid Glass WebView.
 *
 * This module deliberately does not emulate playback. When hosted by the
 * Android app, commands are sent to the native LX services through the
 * WebView bridge. In a normal browser it reports unavailable.
 */
const PROTOCOL_VERSION = 1;
const REQUEST_TIMEOUT_MS = 15000;

let nextId = 1;
const pending = new Map();
const listeners = new Map();

function post(message) {
  const host = window.ReactNativeWebView;
  if (!host || typeof host.postMessage !== 'function') return false;
  host.postMessage(JSON.stringify({ protocol: PROTOCOL_VERSION, ...message }));
  return true;
}

function receive(event) {
  let message;
  try {
    message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
  } catch {
    return;
  }
  if (!message || message.protocol !== PROTOCOL_VERSION) return;

  if (message.type === 'response' && message.id && pending.has(message.id)) {
    const request = pending.get(message.id);
    clearTimeout(request.timer);
    pending.delete(message.id);
    message.error ? request.reject(new Error(message.error)) : request.resolve(message.data);
    return;
  }
  if (message.type === 'event' && typeof message.name === 'string') {
    (listeners.get(message.name) || []).forEach(listener => listener(message.data));
  }
}

if (typeof window !== 'undefined') {
  document.addEventListener('message', receive);
  window.addEventListener('message', receive);
}

export const nativeBridge = {
  get available() {
    return typeof window !== 'undefined' &&
      !!window.ReactNativeWebView &&
      typeof window.ReactNativeWebView.postMessage === 'function';
  },

  request(action, payload = {}) {
    if (!this.available) {
      return Promise.reject(new Error('当前运行环境未连接 Android 原生播放器'));
    }
    const id = `lx-${nextId++}`;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`原生操作超时：${action}`));
      }, REQUEST_TIMEOUT_MS);
      pending.set(id, { resolve, reject, timer });
      if (!post({ type: 'request', id, action, payload })) {
        clearTimeout(timer);
        pending.delete(id);
        reject(new Error('无法发送原生请求'));
      }
    });
  },

  subscribe(name, listener) {
    const current = listeners.get(name) || [];
    current.push(listener);
    listeners.set(name, current);
    return () => {
      const remaining = (listeners.get(name) || []).filter(item => item !== listener);
      if (remaining.length) listeners.set(name, remaining);
      else listeners.delete(name);
    };
  },
};
