<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep the shared atmosphere in the root layout: stationary CSS box-shadow fields and faint CSS galaxies supply night depth, while a canvas draws spectrally-coloured stars, an open cluster, occasional satellites, meteors and restrained pointer-driven parallax; this preserves continuity without a photograph, scrolling particle field, or 3D runtime.
- Keep meteor direction logic in a browser-safe helper with concrete tests so both sides remain supported.
- Keep the first welcome chapter in an isolated full-screen scene; GSAP reveals stationary canvas stars by screen-space distance within four seconds, and only Skip opens the existing map, so later chapters can be added independently without changing the shared atmosphere.

- Keep CSS star fields static and mobile density reduced; canvas stars vary light through a browser-safe, tested helper (slow per-star period and phase, halo varying more than core, headroom below full brightness, reduced-motion bypass) and bright stars are placed on a jittered grid, to keep the sky evenly lit and avoid fast flicker, colour flashes, synchronized pulsing or positional movement.
