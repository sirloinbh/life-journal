// The literature study terms. Ids are never renamed or removed (backend/test/term-ids.txt pins them).
import type { StudyTerm } from './types.js';

export const LITERATURE_TERMS: readonly Readonly<StudyTerm>[] = [
  // Literature — Genres: kinds of works
  {
    id: 'literature-epic',
    domain: 'literature',
    range: 'Genres',
    term: 'Epic',
    meaning: 'A long narrative poem that tells of the great deeds of a hero or a people.',
  },
  {
    id: 'literature-lyric-poetry',
    domain: 'literature',
    range: 'Genres',
    term: 'Lyric Poetry',
    meaning:
      "A poem that expresses the speaker's feelings and thoughts in short, compressed language.",
  },
  {
    id: 'literature-prose-poem',
    domain: 'literature',
    range: 'Genres',
    term: 'Prose Poem',
    meaning:
      'A poem written in continuous sentences without line breaks, but with the rhythm and compression of poetry.',
  },
  {
    id: 'literature-short-story',
    domain: 'literature',
    range: 'Genres',
    term: 'Short Story',
    meaning:
      'A work of fiction short enough to read in one sitting, focused on few characters and one central event.',
  },
  {
    id: 'literature-novella',
    domain: 'literature',
    range: 'Genres',
    term: 'Novella',
    meaning:
      'Fiction longer than a short story and shorter than a novel. It focuses on one event but draws its characters in more depth.',
  },
  {
    id: 'literature-play',
    domain: 'literature',
    range: 'Genres',
    term: 'Play / Drama',
    meaning: 'A text written with dialogue and stage directions to be performed on stage.',
  },
  {
    id: 'literature-essay',
    domain: 'literature',
    range: 'Genres',
    term: 'Essay',
    meaning:
      'A piece in which the writer freely sets down experiences or thoughts in no fixed form.',
  },
  {
    id: 'literature-tragedy',
    domain: 'literature',
    range: 'Genres',
    term: 'Tragedy',
    meaning:
      "A drama that shows a hero's fall through a flaw or fate, bringing sorrow and insight.",
  },
  {
    id: 'literature-comedy',
    domain: 'literature',
    range: 'Genres',
    term: 'Comedy',
    meaning: 'A drama driven by amusing characters and events, usually ending happily.',
  },
  {
    id: 'literature-bildungsroman',
    domain: 'literature',
    range: 'Genres',
    term: 'Bildungsroman',
    meaning:
      'A novel that follows a young protagonist growing into adulthood through many experiences.',
  },
  {
    id: 'literature-dystopia',
    domain: 'literature',
    range: 'Genres',
    term: 'Dystopian Fiction',
    meaning:
      "Fiction set in a dark future society of heavy control or oppression, reflecting today's problems.",
  },
  {
    id: 'literature-magical-realism',
    domain: 'literature',
    range: 'Genres',
    term: 'Magical Realism',
    meaning:
      'A trend in fiction in which supernatural events happen in the real world as if they were ordinary. It was widely used in Latin American fiction.',
  },
  {
    id: 'literature-sonnet',
    domain: 'literature',
    range: 'Genres',
    term: 'Sonnet',
    meaning:
      'A fourteen-line poem with a fixed rhyme pattern, usually built around one thought that turns near the end.',
  },
  {
    id: 'literature-haiku',
    domain: 'literature',
    range: 'Genres',
    term: 'Haiku',
    meaning:
      'A very short poem of three lines, often about a moment in nature, that leaves the rest to the reader.',
  },
  {
    id: 'literature-ode',
    domain: 'literature',
    range: 'Genres',
    term: 'Ode',
    meaning: 'A formal, dignified poem that praises a person, a thing, or an idea.',
  },
  {
    id: 'literature-elegy',
    domain: 'literature',
    range: 'Genres',
    term: 'Elegy',
    meaning:
      'A poem of mourning that grieves for someone who has died and often ends in some consolation.',
  },
  {
    id: 'literature-ballad',
    domain: 'literature',
    range: 'Genres',
    term: 'Ballad',
    meaning:
      'A story told in short rhymed verses, first made to be sung, usually about love, loss, or adventure.',
  },
  {
    id: 'literature-free-verse',
    domain: 'literature',
    range: 'Genres',
    term: 'Free Verse',
    meaning:
      'Poetry that follows no fixed rhyme or meter and lets the line breaks and sound shape its rhythm.',
  },
  {
    id: 'literature-satire',
    domain: 'literature',
    range: 'Genres',
    term: 'Satire',
    meaning:
      'A work that mocks human faults or social problems, using humor and exaggeration to make a point.',
  },
  {
    id: 'literature-fable',
    domain: 'literature',
    range: 'Genres',
    term: 'Fable',
    meaning: 'A short tale, often with talking animals, that ends with a clear moral lesson.',
  },
  {
    id: 'literature-parable',
    domain: 'literature',
    range: 'Genres',
    term: 'Parable',
    meaning:
      'A short story about ordinary life that teaches a moral or spiritual idea by comparison.',
  },
  {
    id: 'literature-allegory',
    domain: 'literature',
    range: 'Genres',
    term: 'Allegory',
    meaning:
      'A story in which characters and events stand for ideas, so a second meaning runs beneath the plot.',
  },
  {
    id: 'literature-romance',
    domain: 'literature',
    range: 'Genres',
    term: 'Romance',
    meaning:
      'In older literature, an adventure story of knights, quests, and love; today also a story centered on a love affair.',
  },
  {
    id: 'literature-gothic-fiction',
    domain: 'literature',
    range: 'Genres',
    term: 'Gothic Fiction',
    meaning:
      'Fiction of dark settings, mystery, and dread, such as haunted houses, secrets, and the supernatural.',
  },
  {
    id: 'literature-detective-fiction',
    domain: 'literature',
    range: 'Genres',
    term: 'Detective Fiction',
    meaning:
      'A story in which an investigator follows clues to solve a crime, and the reader tries to solve it too.',
  },
  {
    id: 'literature-science-fiction',
    domain: 'literature',
    range: 'Genres',
    term: 'Science Fiction',
    meaning:
      'Fiction that imagines changes in science, technology, or society and asks what they would do to people.',
  },
  {
    id: 'literature-historical-fiction',
    domain: 'literature',
    range: 'Genres',
    term: 'Historical Fiction',
    meaning:
      'A made-up story set in a real past period, with the setting and events drawn from history.',
  },
  {
    id: 'literature-fantasy',
    domain: 'literature',
    range: 'Genres',
    term: 'Fantasy',
    meaning:
      'Fiction set in an invented or magical world where the rules of ordinary reality do not apply.',
  },
  {
    id: 'literature-memoir',
    domain: 'literature',
    range: 'Genres',
    term: 'Memoir',
    meaning:
      "A writer's account of a part of their own life, told from personal memory and focused on particular experiences.",
  },
  {
    id: 'literature-autobiography',
    domain: 'literature',
    range: 'Genres',
    term: 'Autobiography',
    meaning: "The story of a person's whole life, written by that person.",
  },
  {
    id: 'literature-biography',
    domain: 'literature',
    range: 'Genres',
    term: 'Biography',
    meaning: "The story of a person's life, written by someone else from research and sources.",
  },
  {
    id: 'literature-novel-of-manners',
    domain: 'literature',
    range: 'Genres',
    term: 'Novel of Manners',
    meaning:
      'A novel that portrays the customs, rules, and social pressures of a particular class and period.',
  },
  {
    id: 'literature-tragicomedy',
    domain: 'literature',
    range: 'Genres',
    term: 'Tragicomedy',
    meaning:
      'A play or story that mixes serious, sad events with comic ones, often ending in a hopeful way.',
  },
  {
    id: 'literature-melodrama',
    domain: 'literature',
    range: 'Genres',
    term: 'Melodrama',
    meaning:
      'A work with exaggerated emotions and clear heroes and villains that aims to stir strong feeling.',
  },
  {
    id: 'literature-farce',
    domain: 'literature',
    range: 'Genres',
    term: 'Farce',
    meaning: 'A comedy built on absurd situations, mistaken identities, and fast, physical action.',
  },
  {
    id: 'literature-pastoral',
    domain: 'literature',
    range: 'Genres',
    term: 'Pastoral',
    meaning:
      'A work that portrays country life, often shepherds, as simple and peaceful compared with the city.',
  },
  {
    id: 'literature-epigram',
    domain: 'literature',
    range: 'Genres',
    term: 'Epigram',
    meaning: 'A short, witty saying or poem that makes its point in a line or two.',
  },
  // Literature — Narration: ways of telling a story
  {
    id: 'literature-point-of-view',
    domain: 'literature',
    range: 'Narration',
    term: 'Point of View',
    meaning: 'A term for who tells the story and from what position.',
  },
  {
    id: 'literature-narrator',
    domain: 'literature',
    range: 'Narration',
    term: 'Narrator',
    meaning: 'The voice that tells the story within a work. It is distinguished from the author.',
  },
  {
    id: 'literature-first-person-protagonist',
    domain: 'literature',
    range: 'Narration',
    term: 'First-Person Protagonist',
    meaning:
      'A mode in which the protagonist is "I" and tells their own story. It makes it easy to reveal inner thoughts directly.',
  },
  {
    id: 'literature-first-person-observer',
    domain: 'literature',
    range: 'Narration',
    term: 'First-Person Observer',
    meaning:
      'A mode in which a minor character, "I", watches the protagonist and tells the story. The protagonist\'s inner thoughts are conveyed only by guesswork.',
  },
  {
    id: 'literature-third-person-observer',
    domain: 'literature',
    range: 'Narration',
    term: 'Third-Person Objective',
    meaning:
      'A mode in which a narrator outside the work shows only what characters say and do. Inner thoughts are left for the reader to guess.',
  },
  {
    id: 'literature-omniscient',
    domain: 'literature',
    range: 'Narration',
    term: 'Omniscient Point of View',
    meaning:
      "A mode in which a narrator outside the work knows and tells every character's inner thoughts and circumstances.",
  },
  {
    id: 'literature-unreliable-narrator',
    domain: 'literature',
    range: 'Narration',
    term: 'Unreliable Narrator',
    meaning:
      'A narrator whose words are hard to take at face value because of delusion, lies, or bias. It leaves readers to find the hidden truth themselves.',
  },
  {
    id: 'literature-stream-of-consciousness',
    domain: 'literature',
    range: 'Narration',
    term: 'Stream of Consciousness',
    meaning:
      "A technique that records the thoughts and sensations in a character's mind as they come, without logic or order.",
  },
  {
    id: 'literature-interior-monologue',
    domain: 'literature',
    range: 'Narration',
    term: 'Interior Monologue',
    meaning: 'A technique that shows what a character says silently to themselves.',
  },
  {
    id: 'literature-free-indirect-discourse',
    domain: 'literature',
    range: 'Narration',
    term: 'Free Indirect Discourse',
    meaning:
      "A way of mixing a character's thoughts into third-person narration in that character's own voice, without quotation marks.",
  },
  {
    id: 'literature-showing-telling',
    domain: 'literature',
    range: 'Narration',
    term: 'Showing and Telling',
    meaning:
      'A pair of terms: showing reveals through scenes and actions, while telling has the narrator explain directly.',
  },
  {
    id: 'literature-epistolary',
    domain: 'literature',
    range: 'Narration',
    term: 'Epistolary Form',
    meaning: 'A way of developing a story through an exchange of letters.',
  },
  {
    id: 'literature-tone',
    domain: 'literature',
    range: 'Narration',
    term: 'Tone',
    meaning:
      "The speaker's attitude and manner of speaking in a work, described with words like warm, cynical, or calm.",
  },
  {
    id: 'literature-narrative-voice',
    domain: 'literature',
    range: 'Narration',
    term: 'Narrative Voice',
    meaning: 'The distinct personality and manner of speaking through which a story is told.',
  },
  {
    id: 'literature-focalization',
    domain: 'literature',
    range: 'Narration',
    term: 'Focalization',
    meaning:
      'Whose eyes a scene is seen through, which decides what the reader is allowed to know and notice.',
  },
  {
    id: 'literature-narratee',
    domain: 'literature',
    range: 'Narration',
    term: 'Narratee',
    meaning: 'The listener or reader that the narrator is speaking to inside the story.',
  },
  {
    id: 'literature-implied-author',
    domain: 'literature',
    range: 'Narration',
    term: 'Implied Author',
    meaning:
      'The picture of the writer that a reader builds from the choices and values a whole work shows.',
  },
  {
    id: 'literature-second-person-narration',
    domain: 'literature',
    range: 'Narration',
    term: 'Second-Person Narration',
    meaning: 'Telling the story as "you", so the reader is made the character who acts.',
  },
  {
    id: 'literature-limited-third-person',
    domain: 'literature',
    range: 'Narration',
    term: 'Limited Third Person',
    meaning: 'A narrator outside the story who knows the thoughts of only one character at a time.',
  },
  {
    id: 'literature-retrospective-narration',
    domain: 'literature',
    range: 'Narration',
    term: 'Retrospective Narration',
    meaning:
      'Telling events from a later time, so the narrator already knows how everything ended.',
  },
  {
    id: 'literature-present-tense-narration',
    domain: 'literature',
    range: 'Narration',
    term: 'Present-Tense Narration',
    meaning: 'Telling the story as if it is happening now, which gives it a sense of immediacy.',
  },
  {
    id: 'literature-naive-narrator',
    domain: 'literature',
    range: 'Narration',
    term: 'Naive Narrator',
    meaning:
      'A narrator, often a child, who does not fully understand what is happening, so the reader sees more than they do.',
  },
  {
    id: 'literature-dramatic-monologue',
    domain: 'literature',
    range: 'Narration',
    term: 'Dramatic Monologue',
    meaning:
      'A speech by one character to a listener, in which the speaker unintentionally reveals their own character.',
  },
  {
    id: 'literature-soliloquy',
    domain: 'literature',
    range: 'Narration',
    term: 'Soliloquy',
    meaning: 'A speech in which a character alone on stage speaks their private thoughts aloud.',
  },
  {
    id: 'literature-aside',
    domain: 'literature',
    range: 'Narration',
    term: 'Aside',
    meaning:
      'A short remark that a character makes to the audience or to themselves and that others on stage do not hear.',
  },
  {
    id: 'literature-direct-speech',
    domain: 'literature',
    range: 'Narration',
    term: 'Direct Speech',
    meaning: "A character's words given exactly as spoken, usually inside quotation marks.",
  },
  {
    id: 'literature-indirect-speech',
    domain: 'literature',
    range: 'Narration',
    term: 'Indirect Speech',
    meaning:
      "A character's words reported by the narrator in their own phrasing, without quotation marks.",
  },
  {
    id: 'literature-dialogue',
    domain: 'literature',
    range: 'Narration',
    term: 'Dialogue',
    meaning:
      'The words that characters say to each other, which reveal personality and move the story on.',
  },
  {
    id: 'literature-dialect',
    domain: 'literature',
    range: 'Narration',
    term: 'Dialect',
    meaning:
      'The way a particular region or group speaks, used in writing to show where a character comes from.',
  },
  {
    id: 'literature-summary',
    domain: 'literature',
    range: 'Narration',
    term: 'Summary',
    meaning:
      'Passing over a long stretch of time in a few sentences instead of showing it moment by moment.',
  },
  {
    id: 'literature-scene',
    domain: 'literature',
    range: 'Narration',
    term: 'Scene',
    meaning:
      'A stretch of story told moment by moment in one time and place, usually with action and dialogue.',
  },
  {
    id: 'literature-pacing',
    domain: 'literature',
    range: 'Narration',
    term: 'Pacing',
    meaning:
      'How fast or slow a story moves, set by how long it stays on events and how much it skips.',
  },
  {
    id: 'literature-authorial-intrusion',
    domain: 'literature',
    range: 'Narration',
    term: 'Authorial Intrusion',
    meaning:
      'A moment when the author or narrator steps out of the story to comment directly to the reader.',
  },
  {
    id: 'literature-metafiction',
    domain: 'literature',
    range: 'Narration',
    term: 'Metafiction',
    meaning: 'Fiction that openly draws attention to the fact that it is a made-up story.',
  },
  {
    id: 'literature-polyphony',
    domain: 'literature',
    range: 'Narration',
    term: 'Polyphony',
    meaning:
      'A work in which many independent voices and viewpoints speak, with none of them declared the final truth.',
  },
  {
    id: 'literature-multiple-narrators',
    domain: 'literature',
    range: 'Narration',
    term: 'Multiple Narrators',
    meaning:
      'Telling one story through several narrators in turn, so events are seen from different sides.',
  },
  {
    id: 'literature-diction',
    domain: 'literature',
    range: 'Narration',
    term: 'Diction',
    meaning:
      "The writer's choice of words, whether plain or formal, common or rare, which shapes tone and style.",
  },
  {
    id: 'literature-mood',
    domain: 'literature',
    range: 'Narration',
    term: 'Mood',
    meaning: 'The feeling a passage creates in the reader, such as calm, dread, or longing.',
  },
  // Literature — Structure: how a story is built
  {
    id: 'literature-plot',
    domain: 'literature',
    range: 'Structure',
    term: 'Plot',
    meaning:
      'The backbone of a story, with events woven by cause and effect rather than by time order alone.',
  },
  {
    id: 'literature-exposition',
    domain: 'literature',
    range: 'Structure',
    term: 'Exposition',
    meaning:
      'The first stage of a story, where characters and setting are introduced and the thread of events appears.',
  },
  {
    id: 'literature-conflict',
    domain: 'literature',
    range: 'Structure',
    term: 'Conflict',
    meaning:
      "Opposing forces between characters, between a character and society, or within a character's mind. It drives the story.",
  },
  {
    id: 'literature-climax',
    domain: 'literature',
    range: 'Structure',
    term: 'Climax',
    meaning: 'The moment conflict is at its highest and the direction of events is decided.',
  },
  {
    id: 'literature-denouement',
    domain: 'literature',
    range: 'Structure',
    term: 'Denouement',
    meaning:
      "The final stage after the climax, where tangled events are resolved and characters' fates are settled.",
  },
  {
    id: 'literature-foreshadowing',
    domain: 'literature',
    range: 'Structure',
    term: 'Foreshadowing',
    meaning: 'A technique of hinting early at events that will happen later.',
  },
  {
    id: 'literature-flashback',
    domain: 'literature',
    range: 'Structure',
    term: 'Flashback',
    meaning: 'A technique that pauses the present story to show something from the past.',
  },
  {
    id: 'literature-frame-story',
    domain: 'literature',
    range: 'Structure',
    term: 'Frame Story',
    meaning:
      'A structure that places another story inside an outer story. The name compares it to a picture set in a frame.',
  },
  {
    id: 'literature-in-medias-res',
    domain: 'literature',
    range: 'Structure',
    term: 'In Medias Res',
    meaning:
      'A way of starting the story in the middle of the action rather than at the beginning. What came before is revealed later.',
  },
  {
    id: 'literature-picaresque',
    domain: 'literature',
    range: 'Structure',
    term: 'Picaresque Structure',
    meaning:
      'A structure that links, one after another, the separate episodes of a wandering protagonist.',
  },
  {
    id: 'literature-open-ending',
    domain: 'literature',
    range: 'Structure',
    term: 'Open Ending',
    meaning:
      "An ending that does not settle how the story ends and leaves it to the reader's interpretation.",
  },
  {
    id: 'literature-protagonist',
    domain: 'literature',
    range: 'Structure',
    term: 'Protagonist',
    meaning: 'The character at the center of the story who drives events.',
  },
  {
    id: 'literature-antagonist',
    domain: 'literature',
    range: 'Structure',
    term: 'Antagonist',
    meaning: 'The character or force that opposes the protagonist and creates conflict.',
  },
  {
    id: 'literature-rising-action',
    domain: 'literature',
    range: 'Structure',
    term: 'Rising Action',
    meaning:
      'The part of a plot where tension builds through a series of complications toward the climax.',
  },
  {
    id: 'literature-falling-action',
    domain: 'literature',
    range: 'Structure',
    term: 'Falling Action',
    meaning: 'The part of a plot after the climax in which the results unfold and tension eases.',
  },
  {
    id: 'literature-turning-point',
    domain: 'literature',
    range: 'Structure',
    term: 'Turning Point',
    meaning:
      'The moment when events change direction and the story can no longer go back to where it was.',
  },
  {
    id: 'literature-inciting-incident',
    domain: 'literature',
    range: 'Structure',
    term: 'Inciting Incident',
    meaning: 'The event that disturbs the opening situation and sets the main conflict in motion.',
  },
  {
    id: 'literature-subplot',
    domain: 'literature',
    range: 'Structure',
    term: 'Subplot',
    meaning:
      'A smaller story that runs alongside the main plot and often echoes or complicates it.',
  },
  {
    id: 'literature-linear-narrative',
    domain: 'literature',
    range: 'Structure',
    term: 'Linear Narrative',
    meaning: 'A story told in the order the events happened, from beginning to end.',
  },
  {
    id: 'literature-nonlinear-narrative',
    domain: 'literature',
    range: 'Structure',
    term: 'Nonlinear Narrative',
    meaning: 'A story that moves back and forth in time instead of following the order of events.',
  },
  {
    id: 'literature-cliffhanger',
    domain: 'literature',
    range: 'Structure',
    term: 'Cliffhanger',
    meaning:
      'An ending that stops at a moment of suspense so the reader must continue to learn what happens.',
  },
  {
    id: 'literature-twist-ending',
    domain: 'literature',
    range: 'Structure',
    term: 'Twist Ending',
    meaning: 'A surprising final turn that changes how the reader understands what came before.',
  },
  {
    id: 'literature-closed-ending',
    domain: 'literature',
    range: 'Structure',
    term: 'Closed Ending',
    meaning: 'An ending that settles the main conflicts and leaves few questions unanswered.',
  },
  {
    id: 'literature-prologue',
    domain: 'literature',
    range: 'Structure',
    term: 'Prologue',
    meaning: 'A section before the main story that gives background or sets the tone.',
  },
  {
    id: 'literature-epilogue',
    domain: 'literature',
    range: 'Structure',
    term: 'Epilogue',
    meaning: 'A short closing section after the main story that shows what happened afterward.',
  },
  {
    id: 'literature-setting',
    domain: 'literature',
    range: 'Structure',
    term: 'Setting',
    meaning:
      'The time and place in which a story happens, together with the surroundings that shape it.',
  },
  {
    id: 'literature-theme',
    domain: 'literature',
    range: 'Structure',
    term: 'Theme',
    meaning:
      'The central idea or question about life that a work keeps returning to, beyond its plot.',
  },
  {
    id: 'literature-motif',
    domain: 'literature',
    range: 'Structure',
    term: 'Motif',
    meaning: 'An image, object, or idea that appears again and again and builds a larger meaning.',
  },
  {
    id: 'literature-round-character',
    domain: 'literature',
    range: 'Structure',
    term: 'Round Character',
    meaning:
      'A character with many sides, contradictions, and inner life, who feels like a real person.',
  },
  {
    id: 'literature-flat-character',
    domain: 'literature',
    range: 'Structure',
    term: 'Flat Character',
    meaning: 'A character built around a single trait or role who does not change or surprise.',
  },
  {
    id: 'literature-foil',
    domain: 'literature',
    range: 'Structure',
    term: 'Foil',
    meaning: "A character whose contrast with another character brings out the other's qualities.",
  },
  {
    id: 'literature-dynamic-character',
    domain: 'literature',
    range: 'Structure',
    term: 'Dynamic Character',
    meaning: 'A character who changes in a meaningful way over the course of the story.',
  },
  {
    id: 'literature-static-character',
    domain: 'literature',
    range: 'Structure',
    term: 'Static Character',
    meaning: 'A character who stays essentially the same from start to finish.',
  },
  {
    id: 'literature-deus-ex-machina',
    domain: 'literature',
    range: 'Structure',
    term: 'Deus ex Machina',
    meaning:
      "A sudden, unlikely event or rescue that solves the plot's problems without being prepared earlier.",
  },
  {
    id: 'literature-red-herring',
    domain: 'literature',
    range: 'Structure',
    term: 'Red Herring',
    meaning: 'A clue or detail that draws the reader toward a false conclusion.',
  },
  {
    id: 'literature-catharsis',
    domain: 'literature',
    range: 'Structure',
    term: 'Catharsis',
    original: 'κάθαρσις',
    meaning:
      'The emotional release and cleansing that an audience feels at the end of a powerful tragedy.',
  },
  {
    id: 'literature-tragic-flaw',
    domain: 'literature',
    range: 'Structure',
    term: 'Tragic Flaw',
    original: 'Hamartia',
    meaning: 'A trait in a hero, such as pride, that leads to their downfall.',
  },
  {
    id: 'literature-peripeteia',
    domain: 'literature',
    range: 'Structure',
    term: 'Peripeteia',
    meaning:
      "A sudden reversal in a story, where a character's fortunes turn to the opposite of what was expected.",
  },
  // Literature — Rhetoric: ways of embellishing expression
  {
    id: 'literature-simile',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Simile',
    meaning: 'An expression that compares two things directly using "like" or "as".',
  },
  {
    id: 'literature-metaphor',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Metaphor',
    meaning:
      'An expression that replaces one thing directly with another, as in "A is B", without a word of comparison.',
  },
  {
    id: 'literature-personification',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Personification',
    meaning:
      'An expression that portrays something not human as thinking and acting like a person.',
  },
  {
    id: 'literature-symbol',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Symbol',
    meaning: 'A concrete thing that stands in for an invisible idea or feeling.',
  },
  {
    id: 'literature-irony',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Irony',
    meaning:
      'An expression that says the opposite of what is meant to convey the meaning more strongly.',
  },
  {
    id: 'literature-paradox',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Paradox',
    meaning: 'An expression that seems self-contradictory on the surface but holds a truth.',
  },
  {
    id: 'literature-hyperbole',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Hyperbole',
    meaning: 'Exaggerating far beyond or below reality to stress a feeling.',
  },
  {
    id: 'literature-parallelism',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Parallelism',
    meaning:
      'An expression that sets phrases of similar structure side by side to create rhythm and contrast.',
  },
  {
    id: 'literature-repetition',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Repetition',
    meaning:
      'An expression that repeats the same word or phrase to stress a meaning and create rhythm.',
  },
  {
    id: 'literature-inversion',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Inversion',
    meaning:
      'An expression that changes the normal word order to put the part to be stressed first.',
  },
  {
    id: 'literature-rhetorical-question',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Rhetorical Question',
    meaning:
      'An expression that deliberately poses a question whose answer is already settled, for emphasis.',
  },
  {
    id: 'literature-allusion',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Allusion',
    meaning:
      'An expression that draws on a well-known work, person, or event to widen its meaning.',
  },
  {
    id: 'literature-oxymoron',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Oxymoron',
    meaning:
      'Putting two opposite words together, as in "bitter sweet", so the clash creates a new meaning.',
  },
  {
    id: 'literature-understatement',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Understatement',
    meaning: 'Saying less than is true to make a point more strongly or more drily.',
  },
  {
    id: 'literature-euphemism',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Euphemism',
    meaning: 'A mild or polite expression used in place of one that sounds harsh or unpleasant.',
  },
  {
    id: 'literature-pun',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Pun',
    meaning: 'A joke that plays on a word with two meanings or on words that sound alike.',
  },
  {
    id: 'literature-metonymy',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Metonymy',
    meaning: 'Naming a thing by something closely linked to it, such as "the crown" for a king.',
  },
  {
    id: 'literature-synecdoche',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Synecdoche',
    meaning:
      'Using a part to stand for the whole, or the whole for a part, as in "all hands on deck".',
  },
  {
    id: 'literature-apostrophe',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Apostrophe',
    meaning:
      'Speaking directly to someone absent, something dead, or an idea, as if it could answer.',
  },
  {
    id: 'literature-anaphora',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Anaphora',
    meaning:
      'Repeating the same word or phrase at the start of successive lines or sentences for force and rhythm.',
  },
  {
    id: 'literature-alliteration',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Alliteration',
    meaning: 'Repeating the same opening consonant sound in nearby words.',
  },
  {
    id: 'literature-assonance',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Assonance',
    meaning: 'Repeating the same vowel sound in nearby words, so the sound links them.',
  },
  {
    id: 'literature-onomatopoeia',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Onomatopoeia',
    meaning: 'A word whose sound imitates the thing it names, such as "buzz" or "thud".',
  },
  {
    id: 'literature-antithesis',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Antithesis',
    meaning: 'Placing opposite ideas side by side in balanced phrases to sharpen the contrast.',
  },
  {
    id: 'literature-chiasmus',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Chiasmus',
    meaning: 'Repeating words or ideas in reverse order, in the form A B, B A.',
  },
  {
    id: 'literature-anticlimax',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Anticlimax',
    meaning:
      'A sudden drop from something serious or grand to something trivial, often for comic effect.',
  },
  {
    id: 'literature-litotes',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Litotes',
    meaning: 'Affirming something by denying its opposite, as in "not bad" for "good".',
  },
  {
    id: 'literature-sarcasm',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Sarcasm',
    meaning: 'Saying the opposite of what is meant in a cutting tone, in order to mock or wound.',
  },
  {
    id: 'literature-imagery',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Imagery',
    meaning:
      "Language that creates pictures or sensations of sight, sound, touch, taste, or smell in the reader's mind.",
  },
  {
    id: 'literature-rhyme',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Rhyme',
    meaning: 'The matching of sounds at the ends of words, usually at the ends of lines of verse.',
  },
  {
    id: 'literature-meter',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Meter',
    meaning:
      'The regular pattern of stressed and unstressed syllables that gives a line of verse its beat.',
  },
  {
    id: 'literature-refrain',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Refrain',
    meaning: 'A line or group of lines repeated at intervals in a poem or song.',
  },
  {
    id: 'literature-enjambment',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Enjambment',
    meaning:
      'Letting a sentence run over the end of a line of verse into the next without a pause.',
  },
  {
    id: 'literature-caesura',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Caesura',
    meaning: 'A pause in the middle of a line of verse, marked by punctuation or by the sense.',
  },
  {
    id: 'literature-zeugma',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Zeugma',
    meaning:
      'One word that governs two others in different senses, as in "she lost her keys and her temper".',
  },
  {
    id: 'literature-synesthesia',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Synesthesia',
    meaning: 'Describing one sense in terms of another, such as a "loud color" or a "sweet sound".',
  },
  {
    id: 'literature-cliche',
    domain: 'literature',
    range: 'Rhetoric',
    term: 'Cliché',
    meaning: 'An expression used so often that it has lost its force and no longer surprises.',
  },
];
