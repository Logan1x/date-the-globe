# Date the Globe

A mobile-first browser game about dating maps from their borders and labels. Each puzzle shows the whole world as a real vector map, with the borders redrawn for that era — a reunited Germany and a dissolving USSR, a Pakistan in two wings, a Germany split by the Wall. The answer is the era shown, not the date a map was made.

Built with Vite, React, TypeScript, Tailwind CSS, and shadcn/ui, drawing Natural Earth geography with d3-geo. No account or backend required.

From this folder, run:

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Run `npm test` for scoring, map controls, and round data. Run `npm run build` to type-check and build the static site in `dist/`.

To try it on a phone on the same trusted Wi-Fi network, run `npm run dev -- --host` and open the Network URL Vite prints.
