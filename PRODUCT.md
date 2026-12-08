# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A solo casual player on their phone, often arriving from a shared daily-result link, playing a few minutes at a time. Classroom and group use are possible but unconfirmed.

## Product Purpose

Date the Globe is a browser game where the player dates a world map from its borders and labels: each puzzle shows a whole world map redrawn for a historical era, and the player guesses the year or decade those borders belong to. Success is daily return visits (daily challenge streak) and shares of the result card.

## Positioning

The mechanism a neighbor cannot copy: real Natural Earth borders redrawn per era with researched, sourced clues pinned to real coordinates — "you date the map from its borders," not trivia questions about history.

## Operating Context

- Mobile-first; played one-handed on a phone over a shared link, desktop is secondary.
- No account, no backend; progress (streak, coach-mark seen) lives in `localStorage`.
- Deployed as static assets on Cloudflare Workers at globe.khushal.work.

## Capabilities and Constraints

- Practice modes: Easy / Medium / Hard, each several rounds. Daily: one date-seeded globe per day for everyone, local streak, shareable result text.
- Guess formats: single year (stepper) or decade range (slider).
- Rounds are data: era definitions in `src/map/eras.ts` merge/split Natural Earth countries; rounds in `rounds.js` carry sourced clues with lat/lng.
- Constraints: no backend, no accounts; share text is generated client-side; bundle must stay small enough for quick mobile loads.

## Brand Commitments

Name "Date the Globe" and the plain-sentence, sourced-clue voice. The clean orange-and-paper look is the incumbent but the user is open to it changing if a better direction shows up.

## Evidence on Hand

Nine rounds of researched clues with links (Wikipedia, Britannica). The origin reel (Ryan Jares, "Can We Pinpoint The Age Of This Globe?") validated the hook. No testimonials, benchmarks, or press — do not fabricate any.

## Product Principles

1. The borders are the puzzle; never decorate the map at the cost of reading it.
2. Zero friction: no accounts, no installs, a round starts in one tap.
3. Every claim on a result screen is sourced.
4. Daily is the retention engine; sharing is the growth engine.
5. Mobile one-handed use decides layout and control sizes.

## Accessibility & Inclusion

The globe is keyboard-operable (arrows rotate, +/- zoom), controls carry aria labels, and instructions exist both visually and for screen readers. No formal WCAG target has been set; keep parity between pointer and keyboard paths.
