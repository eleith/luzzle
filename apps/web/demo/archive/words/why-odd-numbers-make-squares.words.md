---
title: Why Odd Numbers Make Squares
subtitle: A proof you can draw on graph paper
summary: Add the odd numbers in order and watch a square grow one layer at a time.
date_published: 2026-11-27
keywords: math, patterns, writing
---

## Start with one square

Draw a single unit square. To make a $2\times 2$ square, add three squares
around it. To make that square $3\times 3$, add five more. The new layer is
always an L: one strip along the bottom, one along the side, and one shared
corner.

To grow an $(n-1)\times(n-1)$ square into an $n\times n$ square, count the
new squares in those two strips and their corner:

$$
n^2-(n-1)^2=(n-1)+(n-1)+1=2n-1.
$$

## Add up the layers

The first four squares tell the story in miniature:

```math
\begin{aligned}
1             &= 1^2, \\
1+3           &= 2^2, \\
1+3+5         &= 3^2, \\
1+3+5+7       &= 4^2.
\end{aligned}
```

The pattern goes on for as long as your graph paper does. Each odd number is
the size of one new layer, so adding the first $n$ odd numbers counts all the
unit squares in the finished figure:

$$
\sum_{k=1}^{n}(2k-1)=n^2.
$$
