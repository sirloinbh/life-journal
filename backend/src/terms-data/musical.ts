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
  {
    id: 'musical-charm-song',
    domain: 'musical',
    range: 'Numbers',
    term: 'Charm Song',
    meaning:
      'An early, light number in which a character wins the audience over with warmth and personality.',
  },
  {
    id: 'musical-ballad',
    domain: 'musical',
    range: 'Numbers',
    term: 'Ballad',
    meaning:
      'A slow, tender song that lets a character express deep feeling, most often love or longing.',
  },
  {
    id: 'musical-patter-song',
    domain: 'musical',
    range: 'Numbers',
    term: 'Patter Song',
    meaning:
      'A comic song sung very fast, with many words packed into quick, tongue-twisting rhythm.',
  },
  {
    id: 'musical-comic-song',
    domain: 'musical',
    range: 'Numbers',
    term: 'Comic Song',
    meaning:
      'A number written mainly to get laughs through clever lyrics, a funny situation, or an absurd character.',
  },
  {
    id: 'musical-list-song',
    domain: 'musical',
    range: 'Numbers',
    term: 'List Song',
    meaning:
      'A song built from a long list of items, which grows funnier or more moving as the list piles up.',
  },
  {
    id: 'musical-trio',
    domain: 'musical',
    range: 'Numbers',
    term: 'Trio',
    meaning: 'A number sung by three characters, often showing how three viewpoints fit or clash.',
  },
  {
    id: 'musical-quartet',
    domain: 'musical',
    range: 'Numbers',
    term: 'Quartet',
    meaning:
      'A number for four singers, often with the four voices weaving separate lines together.',
  },
  {
    id: 'musical-production-number',
    domain: 'musical',
    range: 'Numbers',
    term: 'Production Number',
    meaning:
      'A large, showy number with the whole company, elaborate dancing, and spectacular staging.',
  },
  {
    id: 'musical-dance-number',
    domain: 'musical',
    range: 'Numbers',
    term: 'Dance Number',
    meaning: 'A number in which dance, more than singing, carries the story or the mood.',
  },
  {
    id: 'musical-dream-ballet',
    domain: 'musical',
    range: 'Numbers',
    term: 'Dream Ballet',
    meaning:
      "An extended dance sequence that shows a character's inner wishes or fears, usually without words.",
  },
  {
    id: 'musical-tap-number',
    domain: 'musical',
    range: 'Numbers',
    term: 'Tap Number',
    meaning:
      'A number built around tap dancing, where the sound of the feet becomes part of the music.',
  },
  {
    id: 'musical-act-one-finale',
    domain: 'musical',
    range: 'Numbers',
    term: 'Act One Finale',
    meaning:
      'The big closing number of the first act, which usually raises the stakes and leaves the audience eager for the second half.',
  },
  {
    id: 'musical-act-two-opener',
    domain: 'musical',
    range: 'Numbers',
    term: 'Act Two Opener',
    meaning:
      'The first number after the interval, which brings the audience back into the story and often sets a new mood.',
  },
  {
    id: 'musical-prologue',
    domain: 'musical',
    range: 'Numbers',
    term: 'Prologue',
    meaning:
      'An opening section, before the story proper, that sets up the world, the mood, or the question of the show.',
  },
  {
    id: 'musical-medley',
    domain: 'musical',
    range: 'Numbers',
    term: 'Medley',
    meaning:
      'Several songs from the show strung together in one piece, often used at the curtain call or on recordings.',
  },
  {
    id: 'musical-bows-music',
    domain: 'musical',
    range: 'Numbers',
    term: 'Bows Music',
    meaning:
      "The music played while the cast takes its bows, usually built from the show's best-known themes.",
  },
  {
    id: 'musical-exit-music',
    domain: 'musical',
    range: 'Numbers',
    term: 'Exit Music',
    meaning:
      'The music played as the audience leaves the theater, closing the evening on a final theme from the score.',
  },
  {
    id: 'musical-vamp',
    domain: 'musical',
    range: 'Numbers',
    term: 'Vamp',
    meaning:
      'A short musical pattern repeated until the stage action is ready for the next part of the song.',
  },
  {
    id: 'musical-segue',
    domain: 'musical',
    range: 'Numbers',
    term: 'Segue',
    meaning:
      'A smooth, direct move from one piece of music to the next with no break between them.',
  },
  {
    id: 'musical-cut-song',
    domain: 'musical',
    range: 'Numbers',
    term: 'Cut Song',
    meaning:
      'A song written for a show but removed before or during its run, often because it slowed the story.',
  },
  {
    id: 'musical-leitmotif',
    domain: 'musical',
    range: 'Numbers',
    term: 'Leitmotif',
    meaning:
      'A short musical theme tied to a person, place, or idea that returns in changed forms as the story develops.',
  },
  {
    id: 'musical-counterpoint-song',
    domain: 'musical',
    range: 'Numbers',
    term: 'Counterpoint Song',
    meaning:
      'A number in which two or more different melodies, often for different characters, are sung at the same time.',
  },
  {
    id: 'musical-key-change',
    domain: 'musical',
    range: 'Numbers',
    term: 'Key Change',
    meaning:
      'A shift to a higher or different key, often used to lift the emotion at the climax of a song.',
  },
  {
    id: 'musical-recitative',
    domain: 'musical',
    range: 'Numbers',
    term: 'Recitative',
    meaning:
      'Sung dialogue that follows the rhythm of speech, used to move the story forward between songs.',
  },
  {
    id: 'musical-soliloquy',
    domain: 'musical',
    range: 'Numbers',
    term: 'Soliloquy',
    meaning:
      'A long solo in which a character alone on stage works through a decision or a feeling.',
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
  {
    id: 'musical-wings',
    domain: 'musical',
    range: 'Stage',
    term: 'Wings',
    meaning:
      "The side areas just out of the audience's sight where performers wait and scenery is kept.",
  },
  {
    id: 'musical-backstage',
    domain: 'musical',
    range: 'Stage',
    term: 'Backstage',
    meaning:
      'All the areas behind and around the stage that the audience never sees, such as dressing rooms and workshops.',
  },
  {
    id: 'musical-apron',
    domain: 'musical',
    range: 'Stage',
    term: 'Apron',
    meaning:
      'The part of the stage that extends forward past the curtain line into the audience area.',
  },
  {
    id: 'musical-orchestra-pit',
    domain: 'musical',
    range: 'Stage',
    term: 'Orchestra Pit',
    meaning: 'The sunken space in front of the stage where the live musicians play.',
  },
  {
    id: 'musical-trap-door',
    domain: 'musical',
    range: 'Stage',
    term: 'Trap Door',
    meaning:
      'A hatch in the stage floor that lets performers or objects appear or vanish from below.',
  },
  {
    id: 'musical-scrim',
    domain: 'musical',
    range: 'Stage',
    term: 'Scrim',
    meaning:
      'A thin, gauzy curtain that looks solid when lit from the front and see-through when lit from behind.',
  },
  {
    id: 'musical-cyclorama',
    domain: 'musical',
    range: 'Stage',
    term: 'Cyclorama',
    meaning:
      'A large, smooth curtain or wall at the back of the stage, lit to look like sky or open space.',
  },
  {
    id: 'musical-backdrop',
    domain: 'musical',
    range: 'Stage',
    term: 'Backdrop',
    meaning: 'A large painted or printed cloth hung at the back of the stage to show the setting.',
  },
  {
    id: 'musical-set-piece',
    domain: 'musical',
    range: 'Stage',
    term: 'Set Piece',
    meaning:
      'A single standing piece of scenery, such as a staircase or a doorway, that can be moved on and off.',
  },
  {
    id: 'musical-wagon',
    domain: 'musical',
    range: 'Stage',
    term: 'Wagon',
    meaning: 'A low platform on wheels that carries scenery or performers on and off the stage.',
  },
  {
    id: 'musical-act-curtain',
    domain: 'musical',
    range: 'Stage',
    term: 'Act Curtain',
    meaning: 'The main curtain that hides the stage before the show and between acts.',
  },
  {
    id: 'musical-safety-curtain',
    domain: 'musical',
    range: 'Stage',
    term: 'Safety Curtain',
    meaning:
      'A fireproof curtain that can drop to separate the stage from the audience in an emergency.',
  },
  {
    id: 'musical-gobo',
    domain: 'musical',
    range: 'Stage',
    term: 'Gobo',
    meaning:
      'A stencil placed in front of a light so it throws a pattern, such as leaves or windows, onto the stage.',
  },
  {
    id: 'musical-moving-light',
    domain: 'musical',
    range: 'Stage',
    term: 'Moving Light',
    meaning:
      'A stage light that can change position, color, and shape by remote control during the show.',
  },
  {
    id: 'musical-sound-design',
    domain: 'musical',
    range: 'Stage',
    term: 'Sound Design',
    meaning:
      'The planning of everything the audience hears, including how voices, music, and effects are balanced and placed.',
  },
  {
    id: 'musical-mixing-desk',
    domain: 'musical',
    range: 'Stage',
    term: 'Mixing Desk',
    meaning:
      'The console where the sound operator adjusts the level of every microphone and instrument.',
  },
  {
    id: 'musical-haze',
    domain: 'musical',
    range: 'Stage',
    term: 'Haze',
    meaning:
      'A fine, light mist released on stage so that beams of light become visible in the air.',
  },
  {
    id: 'musical-projection-mapping',
    domain: 'musical',
    range: 'Stage',
    term: 'Projection Mapping',
    meaning:
      'Using projected images that are fitted to the shape of the set so surfaces seem to change or come alive.',
  },
  {
    id: 'musical-rigging',
    domain: 'musical',
    range: 'Stage',
    term: 'Rigging',
    meaning:
      'The ropes, pulleys, and metal supports above the stage that hold scenery, lights, and flying performers.',
  },
  {
    id: 'musical-prop',
    domain: 'musical',
    range: 'Stage',
    term: 'Prop',
    meaning:
      'Any movable object that a performer handles on stage, such as a letter, a cup, or a suitcase.',
  },
  {
    id: 'musical-quick-change',
    domain: 'musical',
    range: 'Stage',
    term: 'Quick Change',
    meaning:
      'A very fast costume change done backstage, often in seconds, with the help of dressers.',
  },
  {
    id: 'musical-blocking',
    domain: 'musical',
    range: 'Stage',
    term: 'Blocking',
    meaning: 'The planned positions and movements of performers on stage, worked out in rehearsal.',
  },
  {
    id: 'musical-spike-mark',
    domain: 'musical',
    range: 'Stage',
    term: 'Spike Mark',
    meaning:
      'A small strip of colored tape on the stage floor that shows where a person or a piece of scenery must stand.',
  },
  {
    id: 'musical-stage-left-stage-right',
    domain: 'musical',
    range: 'Stage',
    term: 'Stage Left / Stage Right',
    meaning: 'The left and right sides of the stage as seen by a performer facing the audience.',
  },
  {
    id: 'musical-center-stage',
    domain: 'musical',
    range: 'Stage',
    term: 'Center Stage',
    meaning:
      "The middle of the stage, the strongest position for drawing the audience's attention.",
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
  {
    id: 'musical-lead-role',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Lead Role',
    meaning: 'A main character who carries the story and usually sings the most important songs.',
  },
  {
    id: 'musical-principal',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Principal',
    meaning:
      'A performer with a named role and solo material, as opposed to a member of the chorus.',
  },
  {
    id: 'musical-supporting-role',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Supporting Role',
    meaning:
      "A character who helps drive the story or the main character's journey without being the central figure.",
  },
  {
    id: 'musical-chorus',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Chorus',
    meaning:
      'The group of performers who sing and dance together in the large numbers and play smaller roles.',
  },
  {
    id: 'musical-dance-captain',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Dance Captain',
    meaning:
      'A cast member who keeps the choreography exact and teaches it to new or replacement performers.',
  },
  {
    id: 'musical-standby',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Standby',
    meaning:
      'A performer who is ready to take over a lead role when the regular performer cannot go on, and who has no other job in the show.',
  },
  {
    id: 'musical-alternate',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Alternate',
    meaning:
      'A performer who regularly plays a lead role on certain performances so the main performer can rest.',
  },
  {
    id: 'musical-original-cast',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Original Cast',
    meaning: "The performers who first created the roles in a show's first production.",
  },
  {
    id: 'musical-cast-recording',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Cast Recording',
    meaning:
      "An album of the show's songs sung by the cast and played by the orchestra, made for listening outside the theater.",
  },
  {
    id: 'musical-director',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Director',
    meaning:
      'The person who shapes the whole staging, guiding the actors and the design toward one overall vision.',
  },
  {
    id: 'musical-choreographer',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Choreographer',
    meaning: 'The person who designs the dance and movement of the show.',
  },
  {
    id: 'musical-music-director',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Music Director',
    meaning:
      'The person who prepares the singers and the orchestra and usually leads the music in performance.',
  },
  {
    id: 'musical-orchestrator',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Orchestrator',
    meaning: "The person who decides which instruments play which parts of the composer's music.",
  },
  {
    id: 'musical-librettist',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Librettist',
    meaning: 'The writer of the spoken script and story of a musical, known as the book.',
  },
  {
    id: 'musical-lyricist',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Lyricist',
    meaning: 'The writer of the words of the songs.',
  },
  {
    id: 'musical-composer',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Composer',
    meaning: 'The writer of the music of the songs and the score.',
  },
  {
    id: 'musical-company-manager',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Company Manager',
    meaning:
      "The person who looks after the cast and crew's business matters, such as pay, travel, and schedules.",
  },
  {
    id: 'musical-tech-rehearsal',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Tech Rehearsal',
    meaning:
      'A rehearsal that focuses on lights, sound, scene changes, and other technical elements rather than acting.',
  },
  {
    id: 'musical-dress-rehearsal',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Dress Rehearsal',
    meaning:
      'A full run of the show in costume with all technical parts, as close to a real performance as possible.',
  },
  {
    id: 'musical-opening-night',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Opening Night',
    meaning: 'The first official performance, usually attended by critics and invited guests.',
  },
  {
    id: 'musical-matinee',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Matinee',
    meaning: 'A performance held in the afternoon rather than the evening.',
  },
  {
    id: 'musical-standing-ovation',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Standing Ovation',
    meaning:
      'The audience rising to its feet to applaud at the end, as a sign of special appreciation.',
  },
  {
    id: 'musical-program',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Program',
    meaning:
      'The printed booklet handed out at the theater with the cast list, the creative team, and notes about the show.',
  },
  {
    id: 'musical-rush-ticket',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Rush Ticket',
    meaning: 'A low-priced ticket sold on the day of the performance, often in limited numbers.',
  },
  {
    id: 'musical-talkback',
    domain: 'musical',
    range: 'Roles and viewing',
    term: 'Talkback',
    meaning:
      'A short discussion after a performance in which cast or creators answer questions from the audience.',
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
  {
    id: 'musical-rock-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Rock Musical',
    meaning: 'A musical whose score uses rock music rather than traditional theater songs.',
  },
  {
    id: 'musical-operetta',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Operetta',
    meaning:
      'A light form of opera with spoken dialogue, a romantic story, and many waltzes and comic songs, which came before the modern musical.',
  },
  {
    id: 'musical-revue',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Revue',
    meaning:
      'A show made of separate songs, dances, and sketches on a theme, with no single continuous story.',
  },
  {
    id: 'musical-vaudeville',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Vaudeville',
    meaning:
      'A form of popular variety entertainment, with unrelated acts such as comedy, songs, and dances, which shaped early musical theater.',
  },
  {
    id: 'musical-musical-comedy',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Musical Comedy',
    meaning: 'A light musical with a funny story, catchy songs, and a happy ending.',
  },
  {
    id: 'musical-golden-age',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Golden Age',
    meaning:
      'The period from about the 1940s to the 1960s when many of the best-loved book musicals were created.',
  },
  {
    id: 'musical-megamusical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Megamusical',
    meaning:
      'A very large-scale musical with spectacular staging, a continuous score, and long international runs.',
  },
  {
    id: 'musical-dance-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Dance Musical',
    meaning: 'A musical in which choreography is the main way the story is told.',
  },
  {
    id: 'musical-family-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Family Musical',
    meaning:
      'A musical made to be enjoyed by both children and adults, often based on a well-known fairy tale or animated film.',
  },
  {
    id: 'musical-movie-musical',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Movie Musical',
    meaning:
      'A film in which characters sing and dance as part of the story, whether original or adapted from a stage show.',
  },
  {
    id: 'musical-screen-to-stage-adaptation',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Screen-to-Stage Adaptation',
    meaning: 'A stage musical made from an existing film or television story.',
  },
  {
    id: 'musical-off-broadway',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Off-Broadway',
    meaning:
      'New York productions in smaller theaters, usually with 100 to 499 seats, that are often more experimental than Broadway shows.',
  },
  {
    id: 'musical-off-off-broadway',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Off-Off-Broadway',
    meaning:
      'New York productions in very small theaters, with fewer than 100 seats, usually low-budget and experimental.',
  },
  {
    id: 'musical-regional-theater',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Regional Theater',
    meaning:
      'A professional theater company outside the main theater centers that stages its own seasons, often trying out new work.',
  },
  {
    id: 'musical-community-theater',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Community Theater',
    meaning: 'Theater made by local volunteers for their own community, not by paid professionals.',
  },
  {
    id: 'musical-long-run',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Long Run',
    meaning: 'A production that plays for years because audiences keep buying tickets.',
  },
  {
    id: 'musical-limited-run',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Limited Run',
    meaning: 'A production planned from the start to play for a set number of weeks only.',
  },
  {
    id: 'musical-closing-notice',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Closing Notice',
    meaning: "The public announcement of a production's last performance date.",
  },
  {
    id: 'musical-libretto',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Libretto',
    meaning:
      'The spoken text of a musical or opera, including the dialogue, stage directions, and sometimes the lyrics.',
  },
  {
    id: 'musical-score',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Score',
    meaning:
      'The complete written music of a show, including the songs and the instrumental parts.',
  },
  {
    id: 'musical-lyrics',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Lyrics',
    meaning:
      'The words of a song, written to fit the melody and to express a character or move the story.',
  },
  {
    id: 'musical-source-material',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Source Material',
    meaning: 'The earlier book, film, play, or true story that a musical is based on.',
  },
  {
    id: 'musical-royalty',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Royalty',
    meaning: 'A payment made to the writers and owners of a show each time it is performed.',
  },
  {
    id: 'musical-olivier-awards',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Olivier Awards',
    meaning: 'The main annual awards for achievement in London theater, including musicals.',
  },
  {
    id: 'musical-pre-broadway-run',
    domain: 'musical',
    range: 'Production and genres',
    term: 'Pre-Broadway Run',
    meaning:
      'A set of performances in another city before opening on Broadway, used to test and improve the show.',
  },
];
