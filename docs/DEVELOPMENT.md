# Development roadmap & testing

## Phase 1 — Engine spike
Create Vite React TS scaffold. Implement parser, arrangement, resolved slide model, layout and PptxGenJS export. Test actual PPTX in PowerPoint Windows before expanding UI. Exit: valid editable deck and parser tests.

## Phase 2 — Quick Create
Implement tokens, editor, templates, thumbnails, manual edits, fullscreen, export controls, accessibility. Exit: user can paste and export without login; no clipping on fixtures.

## Phase 3 — Studio / local-first
Setlist, song library, project CRUD, autosave, backup/restore, PWA. Exit: reload restores projects; offline reload/export works after cache ready; migration tested.

## Phase 4 — Live production
Dual screen, reconnection, keyboard, blackout, output state. Exit: simulated disconnect and popup-block cases tested.

## Phase 5 — Optional
Bilingual, PDF/PNG, cloud sync, AI only after demand and rights review.

## Test matrix
| Test | Expected |
|---|---|
| Empty or whitespace | No slides, no export |
| CRLF, blank lines | Same output as LF |
| 5 lines at 2 per slide | 2+2+1, no missing text |
| Verse + chorus repeated arrangement | Correct order and repeat |
| Unknown marker / Unicode | Preserve text |
| Very long line | Wrap/split or flag, never truncate |
| Change theme | Preview and exported deck use same style |
| Manual edits then reparse | Explicit confirmation |
| 100 slides and images | No crash; measure export time |
| PowerPoint Windows | Native editable text, correct slides, no clipping |
| Offline reload | Core assets and exporter available |
| Import corrupt JSON | Reject safely; existing data preserved |
| Storage quota exceeded | Explain failure; offer backup |
| Keyboard / mobile | Usable focus order and responsive layout |
| Dual screen reconnect | Latest snapshot, blackout preserved |

## Commands (after scaffold)
`npm install`, `npm run dev`, `npm run build`, `npm run test`, `npm run test:e2e`, `npm run lint`. Configure scripts in package.json; they do not exist in this planning package.

## Release checklist
Build clean, no critical dependency issues, tests pass, real PowerPoint visual QA, keyboard and offline tests, licensed assets only, privacy notice, backup documentation, deploy static site. Record measured performance and known limitations.
