---
layout: home
title: Hue
titleTemplate: A reactive UI library for Roblox
hero:
  name: Hue
  text: Reactive interfaces for Roblox
  tagline: Build Roblox UI with signals, typed JSX, and fine-grained updates inspired by SolidJS 2.0.
  actions:
    - theme: brand
      text: Get started
      link: /getting-started
    - theme: alt
      text: API
      link: /api/
features:
  - title: Fine-grained reactivity
    details: Signals, memos, and effects update the values that depend on them.
  - title: Roblox Instances
    details: Build GuiObjects with typed JSX tags and reactive properties.
  - title: Ownership and cleanup
    details: Share signals across views and dispose subscriptions when a view closes.
---

## Project status

Hue is an early-stage package. Its public API and behavior may change as development continues. Expect rough edges and avoid relying on it for production experiences yet.

Start with [Quick start](/getting-started) to add Hue to a roblox-ts game and mount your first view.

## Where to start

If you are new to Hue, begin with [Quick start](/getting-started), then read [Reactivity](/reactivity) and [Building UI](/building-ui). These guides introduce the package's core primitives and show how to use them in your game.

If you already know the basics and need a function signature, go to the [API](/api/). For copyable patterns, use the [Reference examples](/reference/).

## How these docs are organized

The **Learn** section explains concepts and common UI workflows. **API** lists the package's methods and types. **Reference** collects practical examples. These docs follow the current Hue source. Published versions may differ.
