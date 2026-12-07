# Date the Globe

A mobile-first browser game. You date a world map from its borders and labels. Each puzzle shows the whole world as a vector map, with the borders redrawn for that era. You might see a reunited Germany beside a Soviet Union that is still whole, Pakistan in two wings, or Germany split by the Wall. You date the era those borders belong to.

Built with Vite, React, TypeScript, Tailwind CSS, and shadcn/ui, drawing Natural Earth geography with d3-geo. No account or backend required.

Pick **Daily** for one globe per day that is the same for everyone, with a local streak and a shareable result card. Easy, Medium and Hard are practice modes with several maps each.

From this folder, run:

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Run `npm test` for scoring, map controls, and round data. Run `npm run build` to type-check and build the static site in `dist/`.

To try it on a phone on the same trusted Wi-Fi network, run `npm run dev -- --host` and open the Network URL Vite prints.
