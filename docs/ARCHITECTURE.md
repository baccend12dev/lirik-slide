# Architecture

```mermaid
flowchart TD
 Q[Quick Create] --> E[Song engine]
 S[Studio] --> E
 E --> L[Layout engine]
 L --> M[Resolved slide model]
 M --> P[HTML preview / fullscreen]
 M --> X[PptxGenJS exporter]
 S <--> D[Dexie repository]
 P --> B[BroadcastChannel output]
```

## Data contract (TypeScript proposal)
```ts
type Section = { id: string; label: string; lines: string[] };
type Style = { fontFamily: string; fontPt: number; minFontPt: number; color: string; background: string; assetId?: string; align: 'left'|'center'|'right'; marginIn: number; bold: boolean };
type Song = { id: string; title: string; source: string; sections: Section[]; arrangement: string[]; styleOverride?: Partial<Style>; updatedAt: number };
type Project = { id: string; title: string; songIds: string[]; style: Style; schemaVersion: 1 };
type ResolvedSlide = { id: string; songId: string; sectionId: string; occurrence: number; lines: string[]; style: Style; boxIn: { x:number;y:number;w:number;h:number }; fontPt: number; overflow: boolean };
```
Use stable IDs; project setlist entries should become unique occurrence objects if same song repeats with distinct overrides. Manual edits keyed by stable occurrence + chunk ID; never silently discard on reparse.

## Parsing pipeline
1. Normalize CRLF, remove BOM, trim outer whitespace; retain lyric punctuation and non-Latin characters.
2. Recognize whole-line markers `#Verse 1`, `[Chorus]`, `[Reff]`, `[Bridge]`, `[Bait 2]`; unknown lines remain lyrics. Empty groups omitted.
3. Blank lines form stanzas. Default arrangement preserves input order. Explicit repeated sections are not deduplicated automatically.
4. Expand arrangement by section ID; split each stanza at max lines (default 2, 2–6 configurable), never cross section boundary.
5. Calculate text width and height with loaded font metrics; wrap long lines without dropping characters; reduce font until minimum; if still overflowing split again or flag for manual review.
6. Produce immutable resolved slides; preview/export consume same geometry. Font pt to CSS px at 96 DPI (4/3 factor); use 13.333 × 7.5 inch logical slide with scaled viewport. Export margin and line spacing explicitly; avoid relying on automatic PowerPoint fitting.
7. Export native text, background fill or image, validate no unresolved overflow, sanitize filename. Preserve user edits.

## Storage
Dexie stores: songs(id, updatedAt), projects(id, updatedAt), assets(id), settings(key), drafts(id). Debounce autosave 400ms; flush on navigation when possible. JSON backup with schemaVersion, assets encoded and validated, size limits, collision policy duplicate/replace. Do not trust imported HTML or remote URLs.

## Presentation protocol
Same-origin output channel per session UUID. Messages: READY, SNAPSHOT(revision, slides, activeIndex, blackout), ACK, CLOSE. Send full snapshot on ready/reconnect; ignore stale revisions. Output view read-only, navigation from operator. Handle popup blocked and disconnected output. No auto-placement guarantee across monitors.

## Directory proposal
```
src/core/{parser,arrangement,layout,export-pptx}.ts
src/domain/{types,validation}.ts
src/features/{quick-create,studio,library,presentation}/
src/components/ui/
src/storage/{db,repository,migrations}.ts
src/templates/
src/stores/
src/i18n/
public/{fonts,backgrounds,icons}/
tests/{unit,e2e,fixtures}/
```

## Security and reliability
Render input as text, no innerHTML from user input. Validate image type and size (proposal 10 MB), reject SVG uploads initially, revoke blob URLs. CSP compatible with local assets and blob images. Versioned service-worker updates; never reload during presentation without consent. No network calls carrying lyrics. Error states for quota, malformed import, failed export and unsupported fullscreen.
