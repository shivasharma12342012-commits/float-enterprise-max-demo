# Float Enterprise Max — Interactive Demo

Interactive, zero-build browser demo for **Float Enterprise Max** by NovaForge.

## Features
- **Calm editorial New Chat UI** (collapsible left sidebar, warm linen light & charcoal dark themes, bundled `Anthropic Serif` greeting and AI replies, pill composer with model switcher including Offline Ollama, Harness² verification toggle, `/` slash commands, attachments, and Web Speech dictation).
- **6-Tab Enterprise Operations Hub**: Fleet & Branches (live add vehicle), Bookings & exact-paise Late Return calculator, Customer CRM & DPDP Sec 11/12 export/erasure, Immutable GST Invoice ledger & 1-second FASTag matcher, Workshop & Damage, and Owner Command dashboard with branch revenue chart.
- **Audit Trail & MCP Drawer**: JSON before-and-after diffs persisted locally in `localStorage`.
- **Smart Idle Purchase Popup**: Appears only when the app is completely idle (**4 minutes** default; configurable via `?idle=<seconds>`) **and** no AI model is thinking, streaming, or sending. Includes **Buy Float** (opens a formal pre-written email to `info.novaforge.2026@gmail.com` to purchase a perpetual license for **₹18,00,000**) and **Not Now** (closes and snoozes for another full 4 minutes of inactivity, persisted across reloads).

## Run Locally
Open `index.html` in a browser, or serve with:

```bash
python -m http.server 8788
```

Then visit `http://127.0.0.1:8788`. The purchase popup waits 4 minutes of complete inactivity by default (and another 4 minutes after clicking **Not Now**). Pass `?idle=5` to preview it after 5 seconds of inactivity.

## Credits
Design tokens extracted locally with `skillui` from Float Enterprise Max (`#1A6656` / `#3AA88E` Dispatch Teal accent). Layout & copy refined following `impeccable` and `unslop` (Damir Sokolovsky, `@heydamir`, CC BY 4.0).
