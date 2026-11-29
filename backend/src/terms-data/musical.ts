// The musical study terms. Ids are never renamed or removed (backend/test/term-ids.txt pins them).
import type { StudyTerm } from './types.js';

export const MUSICAL_TERMS: readonly Readonly<StudyTerm>[] = [
  // Musicals — Numbers: kinds and uses of songs
  {
    id: 'musical-number',
    domain: 'musical',
    range: 'Numbers',
    term: 'Number',
    meaning: 'A term for each individual song in a musical.',
  },
  {
    id: 'musical-opening-number',
    domain: 'musical',
    range: 'Numbers',
    term: 'Opening Number',
    meaning:
      'The song at the start of the show. It tells the audience the mood and setting of the work.',
  },
  {
    id: 'musical-i-want-song',
    domain: 'musical',
    range: 'Numbers',
    term: 'I Want Song',
    meaning:
      "A number early on in which the protagonist sings about what they want. It tells the audience the story's goal.",
  },
  {
    id: 'musical-showstopper',
    domain: 'musical',
    range: 'Numbers',
    term: 'Showstopper',
    meaning: 'A number that gets such long applause that the show briefly stops.',
  },
  {
    id: 'musical-eleven-oclock-number',
    domain: 'musical',
    range: 'Numbers',
    term: "Eleven O'Clock Number",
    meaning:
      'A big number the protagonist sings near the end of Act 2. The name comes from the days when shows began around 8:30 p.m. and this number came around 11 p.m.',
  },
  {
    id: 'musical-reprise',
    domain: 'musical',
    range: 'Numbers',
    term: 'Reprise',
    meaning:
      'Singing an earlier number again with changed words or mood. It shows how a character has changed.',
  },
  {
    id: 'musical-duet',
    domain: 'musical',
    range: 'Numbers',
    term: 'Duet',
    meaning: 'A number sung by two people together.',
  },
  {
    id: 'musical-finale',
    domain: 'musical',
    range: 'Numbers',
    term: 'Finale',
    meaning: 'The number that closes an act or the whole show. Many actors often sing it together.',
  },
  {
    id: 'musical-overture',
    domain: 'musical',
    range: 'Numbers',
    term: 'Overture',
    meaning:
      'A piece the band plays before the show that weaves together melodies from the numbers.',
  },
  {
    id: 'musical-entracte',
    domain: 'musical',
    range: 'Numbers',
    term: "Entr'acte",
    meaning: 'A piece the band plays when Act 2 begins after the intermission.',
  },
  {
    id: 'musical-underscore',
    domain: 'musical',
    range: 'Numbers',
    term: 'Underscore',
    meaning: 'Background music laid under dialogue or a scene.',
  },
  {
    id: 'musical-belting',
    domain: 'musical',
    range: 'Numbers',
    term: 'Belting',
    meaning:
      'A way of singing that carries the chest voice up to high notes, loud and strong. It is widely used in musicals.',
  },
  {
    id: 'musical-sung-through',
    domain: 'musical',
    range: 'Numbers',
    term: 'Sung-Through',
    meaning: 'A way of carrying nearly every scene in song, with no spoken dialogue.',
  },
  // Musicals — Stage: space and equipment
  {
    id: 'musical-proscenium',
    domain: 'musical',
    range: 'Stage',
    term: 'Proscenium',
    meaning:
      'The frame that surrounds the front of the stage like a picture frame. The audience watches as if looking in through it.',
  },
  {
    id: 'musical-thrust-stage',
    domain: 'musical',
    range: 'Stage',
    term: 'Thrust Stage',
    meaning: 'A stage that juts out toward the seats so the audience looks on from three sides.',
  },
  {
    id: 'musical-turntable',
    domain: 'musical',
    range: 'Stage',
    term: 'Turntable',
    meaning: 'A stage device whose floor rotates to change scenes or move actors.',
  },
  {
    id: 'musical-fly-system',
    domain: 'musical',
    range: 'Stage',
    term: 'Fly System',
    meaning:
      'A system above the stage for hanging scenery and equipment and raising and lowering them.',
  },
  {
    id: 'musical-blackout',
    domain: 'musical',
    range: 'Stage',
    term: 'Blackout',
    meaning:
      'Turning off all the stage lights to make it completely dark. It is used to end or change a scene.',
  },
  {
    id: 'musical-follow-spot',
    domain: 'musical',
    range: 'Stage',
    term: 'Follow Spot',
    meaning: 'A strong light that follows a moving actor.',
  },
  {
    id: 'musical-upstage-downstage',
    domain: 'musical',
    range: 'Stage',
    term: 'Upstage / Downstage',
    meaning:
      'The back of the stage is upstage and the front near the seats is downstage. The terms come from old stages that rose toward the back.',
  },
  {
    id: 'musical-stage-manager',
    domain: 'musical',
    range: 'Stage',
    term: 'Stage Manager',
    meaning:
      "The person who runs the whole show during a performance by signaling lighting, sound, equipment, and actors' entrances.",
  },
  {
    id: 'musical-cue',
    domain: 'musical',
    range: 'Stage',
    term: 'Cue',
    meaning: "A signal for a change in lighting, sound, or equipment, or for an actor's entrance.",
  },
  {
    id: 'musical-fourth-wall',
    domain: 'musical',
    range: 'Stage',
    term: 'Fourth Wall',
    meaning:
      'The invisible wall thought to lie between stage and audience. An actor speaking directly to the audience is said to break it.',
  },
  {
    id: 'musical-wireless-mic',
    domain: 'musical',
    range: 'Stage',
    term: 'Wireless Microphone',
    meaning:
      "A small wireless microphone stuck to an actor's forehead or cheek that carries the voice without using the hands.",
  },
  {
    id: 'musical-scene-change',
    domain: 'musical',
    range: 'Stage',
    term: 'Scene Change',
    meaning: 'Moving sets and props when the scene changes to create a new space.',
  },
  // Musicals — Roles and viewing
  {
    id: 'musical-ensemble',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Ensemble',
    meaning:
      'The roles of the many actors, apart from the leads, who fill the stage with song and dance together.',
  },
  {
    id: 'musical-understudy',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Understudy',
    meaning:
      'An actor who learns a major role in addition to their own and steps in when that actor cannot appear. Normally they perform in another role.',
  },
  {
    id: 'musical-swing',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Swing',
    meaning:
      'An actor who waits off stage, having learned all the ensemble roles, to fill any vacancy.',
  },
  {
    id: 'musical-multi-casting',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Multi-Casting',
    meaning:
      'A way of having several actors take turns in one role. The same show can look different with different actor combinations.',
  },
  {
    id: 'musical-casting-board',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Casting Board',
    meaning: 'A board posted in the theater with the names of the actors appearing that day.',
  },
  {
    id: 'musical-preview',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Preview',
    meaning:
      'Performances before the official opening, in which the show is refined while watching audience reaction. Tickets are often cheaper.',
  },
  {
    id: 'musical-press-call',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Press Call',
    meaning: 'An event around opening where key scenes are shown to reporters in advance.',
  },
  {
    id: 'musical-curtain-call',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Curtain Call',
    meaning: 'The part after the show when the actors come onstage to greet the audience.',
  },
  {
    id: 'musical-special-curtain-call',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Special Curtain Call',
    meaning:
      'An extra stage after the curtain call, such as singing one number again. Photography is sometimes allowed.',
  },
  {
    id: 'musical-revolving-door',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Repeat Viewing',
    meaning:
      'Watching the same show many times. The name suggests going in and out like a revolving door at a theater.',
  },
  {
    id: 'musical-closing-performance',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Closing Performance',
    meaning:
      'The last performance of a season, or the last performance an actor gives in that season.',
  },
  {
    id: 'musical-stage-door',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Stage Door',
    meaning: 'Waiting for an actor to leave the theater after a show in order to meet them.',
  },
  // Musicals — Production and genres
  {
    id: 'musical-broadway',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Broadway',
    meaning:
      'The theater district in Manhattan, New York, USA. With its many large theaters, it is considered the center of commercial musicals.',
  },
  {
    id: 'musical-west-end',
    domain: 'musical',
    range: 'Production and genres',
    term: 'West End',
    meaning:
      'The theater district in London, UK. Together with Broadway, it is one of the two major centers of musicals.',
  },
  {
    id: 'musical-daehangno',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Daehangno',
    meaning:
      'A theater district in Jongno-gu, Seoul. With many small theaters, it has a lively scene of original musicals and small-theater shows.',
  },
  {
    id: 'musical-license-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Licensed Musical',
    meaning:
      'A musical for which the rights to a foreign work are bought and the show is staged in Korean.',
  },
  {
    id: 'musical-original-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Original Musical',
    meaning: 'A musical newly created in Korea rather than brought in from abroad.',
  },
  {
    id: 'musical-jukebox-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Jukebox Musical',
    meaning:
      'A musical whose story is built by stringing together already well-known popular songs.',
  },
  {
    id: 'musical-book-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Book Musical',
    meaning:
      'A musical centered on a scripted story, with songs and dance carrying that story along. The script is called the book.',
  },
  {
    id: 'musical-concept-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Concept Musical',
    meaning:
      'A musical that strings scenes together around a single theme or idea rather than a plot.',
  },
  {
    id: 'musical-revival',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Revival',
    meaning: 'Staging a work that has finished its run again in a new production.',
  },
  {
    id: 'musical-tour',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Touring Production',
    meaning: 'A show that does not stay in one theater but travels among many cities.',
  },
  {
    id: 'musical-tryout',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Tryout',
    meaning:
      'A show first staged in a small venue or another city before the main run, to refine the work.',
  },
  {
    id: 'musical-workshop',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Workshop',
    meaning:
      'A development-stage showing, mostly of script and songs without sets, to see audience reaction.',
  },
  {
    id: 'musical-tony-awards',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Tony Awards',
    meaning: 'The leading American performing arts awards, given for Broadway plays and musicals.',
  },
];
