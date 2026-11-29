# #269 Add 100 more opera study terms

- Issue: [#269](https://github.com/sirloinbh/life-journal/issues/269)
- Branch: `feat/269-opera-terms`

## Purpose

Part of "100 more terms for each of the six domains" (epic #260). Opera goes from 50 to 150 terms.

## Changes

- `backend/src/terms-data/opera.ts`: 100 new terms, 25 at the end of each existing range, so each range stays one block and the order of the existing terms does not change.
  - Voices (25): Spinto, Heldentenor, Basso Profundo, Basso Buffo, Basso Cantante, Bass-Baritone, Verdi Baritone, Leggero, Soubrette, Dramatic Coloratura, Lyric Coloratura, Fach, Passaggio, Head Voice, Chest Voice, Falsetto, Vibrato, Messa di Voce, Appoggio, Tessitura, Squillo, Sopranist, Haute-Contre, Comprimario, Chorus Voice.
  - Forms (25): Scena, Cavatina, Arioso, Romanza, Cantabile, Strophic Aria, Rondo Aria, Mad Scene, Love Duet, Trio, Quartet, Quintet, Sextet, Finale, Stretta, Concertato, Number Opera, Through-Composed Opera, Secco Recitative, Accompanied Recitative, Sinfonia, Cadenza, Ballet Interlude, Entr'acte, Tempo di Mezzo.
  - Stage and performance (25): Librettist, Stage Director, Set Designer, Costume Designer, Choreographer, Chorus Master, Repetiteur, Stage Manager, Supernumerary, Dress Rehearsal, Sitzprobe, Piano Rehearsal, Premiere, Curtain Call, Encore, Standing Ovation, Box Seat, Stalls, Dress Circle, Gallery, Opera Festival, Season, Revival, Understudy, Opera Glasses.
  - Genres and movements (25): Opera Semiseria, Dramma Giocoso, Opera Comique, Tragedie Lyrique, Dramma per Musica, Masque, Ballad Opera, Rescue Opera, Romantic Opera, Risorgimento Opera, Wagnerian Opera, Russian Opera, Czech Opera, Genero Chico, Opera Bouffe, Opera-Ballet, Pasticcio, Florentine Camerata, Monody, Minimalist Opera, Contemporary Opera, Opera Film, Rock Opera, Peking Opera, Neoclassical Opera.
  - Ids are `opera-<slug>`, ASCII only. No `original` is set.
- `backend/test/term-ids.txt`: the 100 new ids, after the existing opera ids.
- `backend/test/terms.test.ts`: the opera count is 150. The existing tests already check unique ids, one name once per domain, and one block per range.
- No API, screen, or migration change.

## Note

The earlier uncommitted draft of this card was lost when the lane-4 worktree was removed, so these terms were written again from scratch.

## Source

The meanings are sentences written for this app from widely known opera knowledge. They are not copied from a glossary or book. If one is wrong, fix it in the data file.

## Verification

See the PR.
