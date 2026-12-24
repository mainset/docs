---
title: Blocks
---

Blocks are a level above elements. Each is a composition whose structure is defined: a page
skeleton, its header, its plans. Their classes start with `ms-block-` and their tokens with
`--ms-block-*`.

Like elements, each block has two layers: the normalize layer (where the parts sit and how they
move) and the theme layer (the look). The layout also has behaviour, which is script: measuring the
panels' modes, the overlay stack, the header's scroll state. In React that's `@mainset/react/blocks`
([Blocks in React](https://github.com/mainset/ui-stack/blob/main/packages/react/docs/blocks.md));
any other script can drive the same attributes.

| Block                                     | What                                                     |
| ----------------------------------------- | -------------------------------------------------------- |
| [Layout](./01-layout.md)                  | the page: a header, side panels, the content, a footer   |
| [Page header](./page-header.md)           | the top of a page: a title, a sentence and the actions   |
| [Settings section](./settings-section.md) | a group of settings in a card, the buttons in its footer |
| [Sign in](./sign-in.md)                   | signing in or up: a logo, other ways in and your form    |
| [Pricing](./pricing.md)                   | plans side by side                                       |
