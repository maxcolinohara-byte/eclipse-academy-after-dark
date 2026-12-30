# Eclipse Academy: After Dark — Full Rebuild Specification

## Product standard
This rebuild replaces the current single-file prototype as the production foundation. The current prototype is not the visual or content baseline for acceptance. Do not describe the game as complete because static checks pass.

## Visual direction
- Full-screen, high-quality anime visual-novel presentation with richly rendered character illustrations and detailed academy environments.
- Keep artwork, dialogue, interface, relationship indicators, and choices as separate layers. Never bake UI text into scene art.
- Maintain consistent character identity across every scene and outfit: face, eyes, hair silhouette, body proportions, and signature details.
- Create scene-specific backgrounds and character compositions. Do not reuse one generic portrait as a substitute for distinct story moments.
- Ornate, restrained pink / violet / midnight palette with warm gold accents; elegant typography, polished transitions, legible controls.
- Character art must be reviewed at actual game viewport size before acceptance. Reject crude vector stand-ins, CSS figures, and low-detail placeholders.

## Main cast (all adults)
- Aurelia (21): red-haired princess and fire mage; confident, teasing, possessive; school, royal, casual, and summer looks. Route: A Princess's Obsession.
- Luna (20): violet-haired scholar; shy, observant, bookish; glasses and soft oversized layers; library, casual, moonlight looks. Route: The Girl in the Library.
- Seraphina (22): blonde athletic knight; competitive, disciplined, jealous; academy, training, formal, and summer looks. Route: Beyond the Armor.
- The Fourth File (23): silver-haired, red-eyed mysterious woman; missing enrollment date and records modified from the future; secret route and meta-awareness.

## Narrative structure
- Ten chapters total. Chapter 1 is “A New Beginning”; Chapters 2–10 are to be developed sequentially after Chapter 1 is reviewed and approved. The earlier six-chapter outline is superseded.
- Slow-burn individual routes. Establish meaningful one-on-one scenes and relationships before fan-service content.
- Branching choices must produce distinct reactions and lasting consequences. Do not make every option a disguised affection gain.
- Track affection, trust, jealousy, flags, route locks, and story memories separately. Make route and ending logic deterministic and explainable.
- Psychological mystery inspired by the broad genre of fourth-wall-breaking visual novels, with original characters, scenes, and plot: inconsistencies, altered replays, corrupted archive records, and characters noticing player choices.
- Multiple endings per route and a secret truth path. Final confrontation is dramatic and non-graphic; outcome depends on relationship state and prior choices.

## Runtime and UX
- Browser-first, responsive desktop and mobile layout.
- Explicit title screen and clear Play / Continue actions.
- Loading screen reports real asset preparation progress (fetch/decode completion), not a fake timer.
- Crossfade scene art over approximately 1.2–1.6 seconds; preload the next art asset to prevent black flashes and abrupt swaps.
- Scene pacing: show dialogue and reaction after a choice; require a deliberate Continue action before moving on.
- Save/load with versioned, validated data; corrupt or edited saves must not inject HTML or forge route/ending state.
- Character archive, outfit gallery, scene gallery, and memory log unlock as story progress warrants.

## Asset production and integration
- Store artwork as real image assets in a documented asset tree, not inline SVG portraits or CSS-generated figures.
- Produce character design sheets first, then approved expressions/outfits, then scene backgrounds and composited scene art.
- Maintain an asset manifest with stable IDs, character/outfit/scene metadata, dimensions, and alt text.
- Every scene references an explicit art asset; no generic fallback art in accepted story scenes.
- Keep image assets optimized for web delivery while preserving visual detail. Preload only the next required assets and provide graceful, honest load errors.
- Record provenance and generation notes for consistency; avoid text, logos, signatures, or watermarks in generated artwork.

## Engineering quality gates
1. Architecture and story schema reviewed before implementation.
2. Art bible and character identity sheets approved before mass scene production.
3. Asset manifest validates every referenced file and every image decodes successfully.
4. Automated tests cover branching, route locks, relationship calculations, save migration, corruption handling, and all ending conditions.
5. Browser tests cover desktop and mobile, loading, transitions, dialogue, choices, archive, save/load, and complete route playthroughs.
6. Visual QA checks real screenshots at target viewports for composition, crop, readability, image consistency, and absence of placeholders.
7. Deployment URL is opened and manually checked after release. CI success alone is not acceptance.

## Definition of done
The game is complete only when all six chapters, four character files, route branches, unlockable galleries, save/load, and ending paths are integrated; every scene uses approved art; all automated tests pass; and the deployed browser build has been opened and visually checked. Any unfinished asset or scene must be listed as unfinished rather than hidden behind placeholder content.
