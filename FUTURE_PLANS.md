# Future plans

Ideas discussed but intentionally deferred. Not part of the current build.

## 1. Daily challenge + shareable result

A Wordle-style daily mode: one globe per day (same for everyone), with a streak
counter and a shareable result card ("Date the Globe #12, off by 4 years").

- Deterministic daily round selection (e.g. from a date-seeded index).
- Share text or image. No backend. Generate it on the client.
- Local streak via `localStorage`.
- Rationale: the source reel (Ryan Jares, "Can We Pinpoint The Age Of This
  Globe?") went viral on the same "figure out the year" hook. A daily share card
  is how people pass that result on.

## 2. Vintage globe skin

An optional antique-globe visual mode (sepia, graticule, subtle grain) so the
map looks more like a physical globe. Toggleable. The clean orange and paper
theme stays the default.

- Ignored for now by request. Revisit only if the design direction changes.
