# LX Music · Liquid Glass implementation

## Working branch
`liquid-glass/implementation` (branched from `master`). The upstream React Native application remains untouched.

## Phase 1 delivered in this branch
- Added an isolated Vite/React web UI workspace at `liquid-glass-web/`.
- Added a responsive Chinese music-home interface, five navigation destinations, search filtering, track selection and a local mini-player interaction.
- Kept this UI isolated from the React Native 0.73 / React 18 host to avoid an unsafe React major-version upgrade.

## Important status
This is an initial UI workspace, **not** a finished Android app and not yet connected to the native LX playback engine. The current play control is a visual/local interaction only. No APK is claimed at this stage.

## Next engineering gates
1. Build and validate the web workspace in CI.
2. Add the WebView host and a typed, origin-restricted native bridge in the existing React Native app.
3. Connect search, source management, queue, playback state, lyrics, downloads and cache to existing LX Music services.
4. Implement and verify real audio DSP for the equalizer (not a cosmetic toggle).
5. Produce a signed/debug APK and verify installation and background playback on Android.

Only legally usable sources and user-provided/authorized source scripts should be supported. No paywall or access-control bypass is part of this project.
