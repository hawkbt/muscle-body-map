# Changelog

## 0.1.2

- `muscle-body-map/native` on React Native Web: taps no longer log "Unknown event handler property onResponder…" warnings
  (muscles use a plain click there), and each muscle's name is an `aria-label` instead of `accessibilityLabel`.
  Native iOS and Android are unchanged.

## 0.1.1

- `muscle-body-map/react` is marked `"use client"`, so it can be imported from a Next.js server component.
- `muscle-body-map/native` on React Native Web no longer writes an invalid `accessible` attribute to each muscle.

## 0.1.0

First release: `Body` for React and React Native, 28 muscle regions on the front and back,
effort values with a color scale, dark and light themes, an optional tooltip, and upper / lower / full views.
