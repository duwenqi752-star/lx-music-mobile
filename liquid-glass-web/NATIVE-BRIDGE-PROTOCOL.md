# Liquid Glass ↔ Android native bridge protocol

Version: 1

The web workspace must never pretend that local UI state is real playback state.
If it is opened in a browser without `window.ReactNativeWebView`, native actions
reject with an explicit unavailable error.

## Transport

The WebView sends JSON using `window.ReactNativeWebView.postMessage`:

```json
{ "protocol": 1, "type": "request", "id": "lx-1", "action": "player.play", "payload": {} }
```

The Android host must validate the protocol version, allowlist each action,
validate payloads, and return:

```json
{ "protocol": 1, "type": "response", "id": "lx-1", "data": { "ok": true } }
```

or:

```json
{ "protocol": 1, "type": "response", "id": "lx-1", "error": "reason" }
```

Unsolicited native state updates use:

```json
{ "protocol": 1, "type": "event", "name": "player.state", "data": {} }
```

## Planned allowlisted actions

- `player.play`, `player.pause`, `player.toggle`, `player.next`, `player.previous`
- `player.seek` with a finite non-negative position
- `search.songs` with a bounded query string
- `sources.list`, `sources.add`, `sources.remove` (only user-authorized source scripts)
- `queue.get`, `queue.add`, `queue.remove`
- `lyrics.get`
- `downloads.list`, `downloads.enqueue`, `downloads.cancel`

## Security requirements for the Android host

1. Load only the bundled local web app; do not expose the bridge to arbitrary remote origins.
2. Keep WebView debugging disabled in release builds.
3. Validate every action and payload against an explicit allowlist/schema.
4. Do not evaluate source scripts received from the web UI in the host bridge.
5. Return actual native playback/search/download results; never acknowledge a UI-only simulation as success.
6. Emit state events from the existing LX stores/player service, not from WebView-local state.

## Integration status

The web-side request/response client is implemented in
`liquid-glass-web/src/nativeBridge.js`. The Android WebView host and native
action handlers are **not yet implemented**. Therefore this protocol is a
contract, not a claim that playback is already connected.
