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
];
