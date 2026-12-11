# UI/UX — LirikSlide Studio

## Direction
Original, calm professional multimedia workspace. Avoid copying Lyslide's exact composition, branding and assets. Dark workspace default; light mode optional in production. Indonesian default, English via translation dictionaries.

## Design tokens
| Token | Value |
|---|---|
| App background | #10141C |
| Panel | #171D28 |
| Elevated | #202838 |
| Border | #303A4C |
| Primary | #A99AFF |
| Primary strong | #7864E8 |
| Text | #F4F5FA |
| Muted | #A9B3C7 |
| Success | #79D9B2 |
| Warning | #F5C26B |
| Radius | 8 / 12 / 16 px |
| Spacing | 4 / 8 / 12 / 16 / 24 / 32 px |
| UI font | system-ui / Inter if bundled |
| Slide font | Arial default |

## Screens
Quick Create: compact top bar (brand, mode switch, Present, Export); left editor with title, text, lines/slide; center preview with thumbnails; right appearance inspector. No project creation required.
Studio: left setlist and add song, center preview + lyrics editor, right style inspector; top export scope. Keep a visible Quick Create switch.
Presentation: black canvas outside 16:9, no UI overlay on projection. Operator keyboard: arrow keys/space, B blackout, Escape exit; shortcuts disabled while editing text.
Library: search local songs, recent projects, duplicate/delete, import/export backup. Empty state gives one primary action.

## Responsive
Desktop ≥1200: 3 panels (280px / flexible / 280px); tablet 768–1199: inspector collapses; phone <768: stacked editor/preview/style and sticky actions. No horizontal scroll except thumbnail strip. Target 44px touch targets; visible focus; semantic labels; no status conveyed only via color.

## Preset slides (all original solid/gradient concepts)
| Name | Background | Text |
|---|---|---|
| Classic Black | #101010 | #FFFFFF |
| Ivory | #F2E7D5 | #49392C |
| Midnight Blue | #142D55 | #FFFFFF |
| Forest | #20483D | #F1F5E8 |
| Plum | #38234F | #FFFFFF |
| Paper | #FFFFFF | #202020 |

## Interaction states
Empty: paste hint, export disabled. Loading: progress during export, prevent duplicate export. Overflow: highlight affected thumbnail, explain fix. Saved: local only indicator. Offline: show ready only after cache confirmed. Error: recoverable message and retry. Delete project: confirm. Reparse edited slide: confirm. Export: choose current song or whole setlist, filename preview.

## Prototype
`../design/prototype.html` is standalone interaction demo. Includes sample original lyrics, two modes, auto split, template selection, font sizing, slide navigation and fullscreen. It demonstrates visual layout only; no durable storage, production arrangement editor, PPTX export, PWA or dual-screen implementation.
