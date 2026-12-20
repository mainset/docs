---
title: Blocks
---

Blocks are a level above elements: compositions whose structure is defined, such as a whole page
skeleton. Their classes start with `ms-block-` and their tokens with `--ms-block-*`.

Like elements, each block has two layers: the normalize layer (where the parts sit and how they
move) and the theme layer (the look). The behaviour is script: measuring the panels' modes, the
overlay stack, the header's scroll state. In React that's `@mainset/react/blocks`
([Blocks in React](https://github.com/mainset/ui-stack/blob/main/packages/react/docs/blocks.md));
any other script can drive the same attributes.

| Block                    | What                                                   |
| ------------------------ | ------------------------------------------------------ |
| [Layout](./01-layout.md) | the page: a header, side panels, the content, a footer |
