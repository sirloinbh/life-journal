# #268 Add 100 more movie study terms

- Issue: [#268](https://github.com/sirloinbh/life-journal/issues/268)
- Branch: `feat/268-movie-terms`

## Changes — 2026-11-29

Added 100 movie terms to `backend/src/terms-data/movie.ts`, so the domain now has 150. Each of the four ranges got 25 new terms, placed at the end of its own block so every range stays in one block:

- Shooting (25): shot sizes (wide, establishing, full, cowboy, two-shot, group), angles (Dutch, bird's-eye, worm's-eye, eye-level), camera movement (aerial, dolly, dolly zoom, zoom, crane, Steadicam, whip pan), focus and look (rack, deep, shallow, lens flare, anamorphic, aspect ratio), and lighting (high-key, low-key).
- Editing (25): continuity editing, eyeline and graphic matches, cutaway, reaction shot, smash cut, L-cut, J-cut, wipe, iris, freeze frame, slow/fast motion, time-lapse, split screen, parallel and elliptical editing, rough/final/assembly cut, pacing, cutting on action, bookend, intercut, transition.
- Direction and story (25): story structure and devices (three-act structure, inciting incident, plot twist, red herring, cliffhanger, subplot, in medias res, flash-forward, non-linear narrative), characters and narration, genre and movements (auteur, new wave, neorealism, German Expressionism), and release kinds (blockbuster, independent film, remake, sequel, prequel).
- Sound and production (25): sound design, effects, ambient sound, room tone, mixing, soundtrack, needle drop, leitmotif, dubbing, subtitles, crew roles, practical effects, CGI, green screen, motion capture, and shoot terms (principal photography, dailies, call sheet, wrap).

Ids are `movie-<slug>` and were appended to `backend/test/term-ids.txt` after the existing movie ids. Meanings are written in this app's own words. `backend/test/terms.test.ts` now expects 150 movie terms.

## Verification

- `npm run check`: see the PR.
