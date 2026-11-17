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

<!-- AGENT-MEMORY:BEGIN -->
- Keep the editor at the TanStack index route and dynamically load the react-pdf workspace after hydration, because PDF rendering is browser-only.
- Keep catalog state in a validated localStorage hook and logo state in memory; the editor must work without a service connection.
- Use one pure TabelaValidadesPDF document for both preview and export so the printed results remain identical.
- Render preview pages from the export blob with PDF.js and offer that blob in the browser's native PDF reader, because embedded PDF readers can be blank on mobile and headless browsers.
- Serve the full Arimo TTF files from public/fonts for PDF fonts, because the fontsource subsets omit the required less-than-or-equal glyph; the browser build of @react-pdf/font always fetches the font over HTTP, so the source must be a URL served by the app.
- Define editor styling in the global semantic design system; keep print-specific sizes and colors isolated in the PDF document.
<!-- AGENT-MEMORY:END -->
