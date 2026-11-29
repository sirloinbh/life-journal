# #267 Add 100 more literature study terms

- Issue: [#267](https://github.com/sirloinbh/life-journal/issues/267)
- Branch: `feat/267-literature-terms`

## Purpose

Part of "100 more terms for each of the six domains" (epic #260). Literature goes from 50 to 150 terms.

## Changes

- `backend/src/terms-data/literature.ts`: 100 new terms, 25 at the end of each existing range, so each range stays one block and the order of the existing terms does not change.
  - Genres (25): Sonnet, Haiku, Ode, Elegy, Ballad, Free Verse, Satire, Fable, Parable, Allegory, Romance, Gothic Fiction, Detective Fiction, Science Fiction, Historical Fiction, Fantasy, Memoir, Autobiography, Biography, Novel of Manners, Tragicomedy, Melodrama, Farce, Pastoral, Epigram.
  - Narration (25): Narrative Voice, Focalization, Narratee, Implied Author, Second-Person Narration, Limited Third Person, Retrospective Narration, Present-Tense Narration, Naive Narrator, Dramatic Monologue, Soliloquy, Aside, Direct Speech, Indirect Speech, Dialogue, Dialect, Summary, Scene, Pacing, Authorial Intrusion, Metafiction, Polyphony, Multiple Narrators, Diction, Mood.
  - Structure (25): Rising Action, Falling Action, Turning Point, Inciting Incident, Subplot, Linear Narrative, Nonlinear Narrative, Cliffhanger, Twist Ending, Closed Ending, Prologue, Epilogue, Setting, Theme, Motif, Round Character, Flat Character, Foil, Dynamic Character, Static Character, Deus ex Machina, Red Herring, Catharsis, Tragic Flaw, Peripeteia.
  - Rhetoric (25): Oxymoron, Understatement, Euphemism, Pun, Metonymy, Synecdoche, Apostrophe, Anaphora, Alliteration, Assonance, Onomatopoeia, Antithesis, Chiasmus, Anticlimax, Litotes, Sarcasm, Imagery, Rhyme, Meter, Refrain, Enjambment, Caesura, Zeugma, Synesthesia, Cliché.
  - Ids are `literature-<slug>`. `original` is set only for Catharsis (κάθαρσις) and Tragic Flaw (Hamartia), where the original-language name differs from the term.
  - Scope choices: Allegory is a Genre (not Rhetoric) and Satire is a Genre, so no name repeats; Rhetoric holds figures of speech and the sound devices of verse.
- `backend/test/term-ids.txt`: the 100 new ids, after the existing literature ids.
- `backend/test/terms.test.ts`: the literature count is 150. The existing tests already check unique ids, one name once per domain, and one block per range.
- No API, screen, or migration change; the screen lists terms from the data and its range grouping needs no change.

## Source

The meanings are sentences written for this app from widely known literary concepts. They are not copied from a glossary or book. If one is wrong, fix it in the data file.

## Verification

See the PR.
