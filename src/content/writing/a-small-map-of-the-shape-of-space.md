---
title: "A small map of the shape of space"
description: "On topology, invariants, and the pleasure of knowing what survives when everything else is stretched."
date: "2026-09-07"
tags: ["topology", "mathematics", "structure"]
---

> 空间可以被揉皱，但有些东西不会跟着改变。

The first time I saw a coffee mug turn into a doughnut, I did not believe it. Not because the picture was strange, but because the claim seemed too strong. A mug has a handle, a rim, an inside and an outside. A doughnut is a ring. They are not the same object. Anyone can see that.

Topology says: give me a while.

Not “the same” in the sense of shape, or size, or material. The same in the sense that one can be continuously deformed into the other — stretched, bent, compressed — without cutting, tearing, or gluing together points that were not already together. The handle becomes the hole. The body becomes the tube. Nothing is added. Nothing is lost. The mug was always a doughnut wearing a costume.

![A coffee mug deforming into a torus, with the label genus one](/images/notes/topology-mug-torus.svg)

*Figure 1 — A homeomorphism preserves the hole, not the cup.*

## The end of distance

Geometry begins with distance. Topology begins when you stop measuring it.

A topological space is not a shape. It is a rule for what counts as near. Give me a set of points and tell me which subsets are open; you have given me a way to talk about continuity without ever mentioning a ruler. Two spaces are equivalent if there is a continuous bijection between them whose inverse is also continuous. That map is a homeomorphism. It is allowed to distort everything except the pattern of nearness.

This sounds like a game for people who enjoy definitions. It is also one of the most practical habits of thought I know. When a problem feels impossible, it is often because I am still measuring the wrong thing. I am preserving distances that do not matter, and missing the invariant that does.

> A topological invariant is a question whose answer does not change when the space is bent.

## The hole is not a thing

Here is the first real surprise: a hole is not an object. You cannot point to it. You can point to the material around it, but the hole itself is an absence with consequences.

The Euler characteristic makes this precise. Triangulate a surface — cover it with triangles that meet edge to edge — and count vertices, edges, and faces:

**χ = V − E + F**

For a sphere, no matter how you triangulate it, χ = 2. For a torus, χ = 0. A coffee mug has χ = 0 too, because the mug and the torus are homeomorphic. The number does not care about the mug. It cares about the hole.

![A sphere with Euler characteristic two beside a torus with Euler characteristic zero](/images/notes/topology-invariants.svg)

*Figure 2 — Local data changes. A global invariant does not.*

This is the kind of fact that changes how you look at a proof. You stop asking whether two descriptions are literally the same, and start asking what they preserve. A change of coordinates, a different basis, a cleaner abstraction — none of them are the object. They are maps. The invariant is what all the maps agree on.

The same instinct appears in software. A refactor is a homeomorphism of a codebase: it is allowed to move everything around, as long as the behaviour that matters survives. The hard part is not the moving. The hard part is knowing which behaviour matters. That is an invariant question disguised as an engineering question.

## Loops that cannot let go

Now cut a circle out of the plane. The circle has a hole. A loop drawn around the hole cannot shrink to a point without crossing the hole. A loop drawn elsewhere can. Both loops look like loops; only one is trapped.

The fundamental group turns this into algebra. Fix a base point. Consider all loops that start and end there, up to continuous deformation. Concatenate them. The result is a group. For the torus, it is:

**π₁(T²) ≅ ℤ × ℤ**

Two independent directions. A loop that goes around the hole; a loop that goes around the tube; and every other loop is some combination of those two. The notation is compact, but the idea is almost physical: the hole gives the space a memory of direction.

![A torus with two non-contractible loops and one contractible loop](/images/notes/topology-loops.svg)

*Figure 3 — The hole is not drawn. It is detected.*

I like this because it is a rare case where mathematics gives you a tool for something you can feel with your hands. You can run a finger along a surface and know that something is in the way. The fundamental group is the formal version of that knowledge. It does not tell you where the hole is. It tells you that the hole is there.

## What survives

Topology is sometimes described as geometry with the distances rubbed out. I think that is only half right. It is geometry with the *wrong* distances rubbed out. The point is not to lose information. The point is to find the information that was load-bearing all along.

This is why I keep returning to it. Most of the problems I care about — in mathematics, in AI, in systems — are not problems of calculation. They are problems of representation. The formula is correct, but the coordinates are bad. The model works, but the abstraction has hidden a boundary. The code passes, but the invariant was never named.

A good invariant is a kind of honesty. It refuses to be impressed by the costume. It asks: if I stretch this, what still holds? If I change the basis, what remains? If I remove the decoration, what is actually there?

## A map, not a territory

There is a temptation, once you learn topology, to topologize everything. To call every change a deformation, every difference a choice of coordinates, every disagreement a failure to find the right invariant. That is too easy. Some differences are real. Some distances matter. A proof and a poem are not homeomorphic, and a bad abstraction can hide more than it reveals.

The useful question is not “is everything the same?” It is “what kind of sameness is this?” A map of a space is always a choice of structure. Choose a coarse enough topology and every space collapses. Choose a fine enough one and nothing can be compared. The craft is in the middle: enough structure to say something true, little enough to let the truth travel.

That is the small map I keep in my notebook. Not a map of stars, and not a map of everywhere. A map of the shapes that survive when I stop holding on to the surface.

The mug is a doughnut. The doughnut is a hole with a surface around it. The hole is not the thing. The hole is what the thing remembers.
