# Kanban Board

A Trello-style **Progressive Web App (PWA)** Kanban board that works offline. Boards, lists, and cards are stored in your browser and persist across sessions. Ideal for use in tunnels, on a plane, or anywhere without a connection.

## Features

- **Offline-first**: Service Worker caches the app and assets; data is stored in IndexedDB so the board works without network.
- **Trello-like UX**: One board with multiple lists (columns) and cards. Drag cards between lists or reorder them within a list; drag list headers to reorder columns.
- **Light/dark mode**: Theme toggle in the header; respects system preference when no choice is saved.
- **Import/Export**: Export the full board to JSON or import from a previously exported file.
- **Responsive**: Usable on phones, tablets, and desktops with touch-friendly drag handles and horizontal scrolling for lists.

## Getting started

### Install dependencies

```bash
npm install --legacy-peer-deps
```

*(`--legacy-peer-deps` is needed because the PWA plugin does not yet declare support for Vite 7.)*

### Run in development

```bash
npm run dev
```

Open the URL shown in the terminal (e.g. `http://localhost:5173`).

### Build for production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

The built app is in `dist/`. Serve that folder over HTTPS (or localhost) for the Service Worker and PWA install to work correctly.

## How to use

- **Board**: One board is created by default. Its title is shown in the header.
- **Lists**: Click **+ Add list** to add a column. Click a list title to edit it. Use the **Delete** button on a list header to remove that list (you’ll be asked to confirm) (and all its cards). Drag the list header (grip on the left) to reorder columns.
- **Cards**: Click **+ Card** on a list to add a card. Click a card to edit title, description, and due date; use **Delete** in the editor to remove the card. Drag the card handle (top-right) to move cards between lists or reorder within a list.
- **Offline**: Load the app once while online so the Service Worker and cache are installed. After that, you can use the board without a connection; changes are saved to IndexedDB and persist when you come back online.
- **Import/Export**: Use **Export** in the header to download the current board as JSON. Use **Import** to choose a JSON file and replace the current board with its contents (same format as export).
- **Theme**: Use the 🌙/☀️ button in the header to switch between dark and light mode. The choice is stored in `localStorage`.

## Tech stack

- **Vite 7** + **React 19** + **TypeScript**
- **vite-plugin-pwa** for Service Worker and web app manifest
- **@dnd-kit** for drag-and-drop (lists and cards)
- **idb** for IndexedDB access and persistence

## Project structure

| Path | Description |
|------|--------------|
| `src/App.tsx` | Root component: theme, import/export, board state |
| `src/components/Board.tsx` | Board layout, DnD context, list/card handlers |
| `src/components/List.tsx` | List column with sortable cards |
| `src/components/Card.tsx` | Card item with inline edit |
| `src/store/db.ts` | IndexedDB open/load/save for the board |
| `src/lib/importExport.ts` | JSON export/import and file read |
| `src/styles/theme.css` | CSS variables for light/dark theme |
| `public/` | Static assets; PWA manifest and SW are generated at build |

## License

MIT
