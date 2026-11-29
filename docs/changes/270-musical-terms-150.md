# #270 Add 100 more musical study terms

- Issue: [#270](https://github.com/sirloinbh/life-journal/issues/270)
- Branch: `feat/270-musical-terms`

## Purpose

Part of "100 more terms for each of the six domains" (epic #260). Musicals go from 50 to 150 terms.

## Changes

- `backend/src/terms-data/musical.ts`: 100 new terms, 25 at the end of each existing range, so each range stays one block and the order of the existing terms does not change.
  - Numbers (25): Charm Song, Ballad, Patter Song, Comic Song, List Song, Trio, Quartet, Production Number, Dance Number, Dream Ballet, Tap Number, Act One Finale, Act Two Opener, Prologue, Medley, Bows Music, Exit Music, Vamp, Segue, Cut Song, Leitmotif, Counterpoint Song, Key Change, Recitative, Soliloquy.
  - Stage (25): Wings, Backstage, Apron, Orchestra Pit, Trap Door, Scrim, Cyclorama, Backdrop, Set Piece, Wagon, Act Curtain, Safety Curtain, Gobo, Moving Light, Sound Design, Mixing Desk, Haze, Projection Mapping, Rigging, Prop, Quick Change, Blocking, Spike Mark, Stage Left / Stage Right, Center Stage.
  - Roles and viewing (25): Lead Role, Principal, Supporting Role, Chorus, Dance Captain, Standby, Alternate, Original Cast, Cast Recording, Director, Choreographer, Music Director, Orchestrator, Librettist, Lyricist, Composer, Company Manager, Tech Rehearsal, Dress Rehearsal, Opening Night, Matinee, Standing Ovation, Program, Rush Ticket, Talkback.
  - Production and genres (25): Rock Musical, Operetta, Revue, Vaudeville, Musical Comedy, Golden Age, Megamusical, Dance Musical, Family Musical, Movie Musical, Screen-to-Stage Adaptation, Off-Broadway, Off-Off-Broadway, Regional Theater, Community Theater, Long Run, Limited Run, Closing Notice, Libretto, Score, Lyrics, Source Material, Royalty, Olivier Awards, Pre-Broadway Run.
  - Ids are `musical-<slug>`. No term sets `original`, because every name is the English term itself.
  - Scope choices: terms shared with other domains are written for musicals (Soliloquy, Recitative, Libretto, Prologue); the existing Opera and Literature data use different ids and names.
- `backend/test/term-ids.txt`: the 100 new ids, after the existing musical ids.
- `backend/test/terms.test.ts`: the musical count is 150. The existing tests already check unique ids, one name once per domain, and one block per range.
- No API, screen, or migration change; the screen lists terms from the data and its range grouping needs no change.

## Source

The meanings are sentences written for this app from widely known musical-theater knowledge. They are not copied from a glossary or book. If one is wrong, fix it in the data file.

## Verification

See the PR.
