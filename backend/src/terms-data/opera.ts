// The opera study terms. Ids are never renamed or removed (backend/test/term-ids.txt pins them).
import type { StudyTerm } from './types.js';

export const OPERA_TERMS: readonly Readonly<StudyTerm>[] = [
  // Opera — Voices: kinds of voices
  {
    id: 'opera-soprano',
    domain: 'opera',
    range: 'Voices',
    term: 'Soprano',
    meaning: 'The highest female voice. It often takes the heroine in opera.',
  },
  {
    id: 'opera-mezzo-soprano',
    domain: 'opera',
    range: 'Voices',
    term: 'Mezzo-Soprano',
    meaning:
      'A female voice a little lower than the soprano. It also takes roles such as mothers, seductresses, and boys.',
  },
  {
    id: 'opera-contralto',
    domain: 'opera',
    range: 'Voices',
    term: 'Contralto',
    meaning: 'The lowest female voice. It has a dark, deep sound and is rare.',
  },
  {
    id: 'opera-countertenor',
    domain: 'opera',
    range: 'Voices',
    term: 'Countertenor',
    meaning: 'A male singer who uses falsetto to sing in the female alto or mezzo-soprano range.',
  },
  {
    id: 'opera-tenor',
    domain: 'opera',
    range: 'Voices',
    term: 'Tenor',
    meaning: 'The highest male voice. It often takes the hero in opera.',
  },
  {
    id: 'opera-baritone',
    domain: 'opera',
    range: 'Voices',
    term: 'Baritone',
    meaning: 'A male voice between tenor and bass. It often takes villains, fathers, and friends.',
  },
  {
    id: 'opera-bass',
    domain: 'opera',
    range: 'Voices',
    term: 'Bass',
    meaning:
      'The lowest male voice. It often takes weighty roles such as kings, priests, and old men.',
  },
  {
    id: 'opera-coloratura',
    domain: 'opera',
    range: 'Voices',
    term: 'Coloratura',
    meaning:
      'A style of singing rapid notes and high pitches with brilliant ornament, or a singer good at it.',
  },
  {
    id: 'opera-lyric',
    domain: 'opera',
    range: 'Voices',
    term: 'Lirico / Lyric',
    meaning: 'A voice type that is clear and soft and suits lyrical songs.',
  },
  {
    id: 'opera-dramatic',
    domain: 'opera',
    range: 'Voices',
    term: 'Drammatico / Dramatic',
    meaning:
      'A voice type that is big and powerful enough to cut through a large orchestra. It suits the intense roles of tragedy.',
  },
  {
    id: 'opera-prima-donna',
    domain: 'opera',
    range: 'Voices',
    term: 'Prima Donna',
    meaning: 'The most important female singer, who takes the heroine in an opera.',
  },
  {
    id: 'opera-trouser-role',
    domain: 'opera',
    range: 'Voices',
    term: 'Trouser Role',
    meaning:
      'A role in which a female singer, usually a mezzo-soprano, dresses as a man and plays a boy or young man.',
  },
  // Opera — Forms: the parts of a work
  {
    id: 'opera-aria',
    domain: 'opera',
    range: 'Forms',
    term: 'Aria',
    meaning: 'A solo song in which a character expresses their feelings.',
  },
  {
    id: 'opera-recitative',
    domain: 'opera',
    range: 'Forms',
    term: 'Recitativo',
    meaning: 'A part that carries the plot forward by singing in a speech-like manner.',
  },
  {
    id: 'opera-overture',
    domain: 'opera',
    range: 'Forms',
    term: 'Overture',
    meaning:
      'A piece played by the orchestra alone before the curtain rises. It can preview melodies from the work.',
  },
  {
    id: 'opera-prelude',
    domain: 'opera',
    range: 'Forms',
    term: 'Prelude',
    meaning:
      'A short orchestral piece played before the curtain opens. It is shorter than an overture and often leads straight into the next scene.',
  },
  {
    id: 'opera-intermezzo',
    domain: 'opera',
    range: 'Forms',
    term: 'Intermezzo',
    meaning: 'A piece the orchestra plays between acts or scenes.',
  },
  {
    id: 'opera-duet',
    domain: 'opera',
    range: 'Forms',
    term: 'Duet',
    meaning:
      'A song sung by two people together. It is common in love declarations and quarrel scenes.',
  },
  {
    id: 'opera-ensemble',
    domain: 'opera',
    range: 'Forms',
    term: 'Ensemble',
    meaning:
      'A part sung by three or more characters together. Each may sing a different emotion at the same time.',
  },
  {
    id: 'opera-chorus',
    domain: 'opera',
    range: 'Forms',
    term: 'Chorus',
    meaning:
      'A song sung together by many characters such as a crowd or villagers, or the singers who perform it.',
  },
  {
    id: 'opera-cabaletta',
    domain: 'opera',
    range: 'Forms',
    term: 'Cabaletta',
    meaning:
      'A fast, brilliant closing section that follows a slow song. It is common in 19th-century Italian opera.',
  },
  {
    id: 'opera-da-capo-aria',
    domain: 'opera',
    range: 'Forms',
    term: 'Da Capo Aria',
    meaning:
      'An aria in the order first part, contrasting part, first part again. The singer adds ornaments to the returning first part. It is common in Baroque opera.',
  },
  {
    id: 'opera-leitmotif',
    domain: 'opera',
    range: 'Forms',
    term: 'Leitmotif',
    meaning:
      'A short melody that stands for a particular character, object, or idea and recurs each time it appears. Wagner used it often.',
  },
  {
    id: 'opera-libretto',
    domain: 'opera',
    range: 'Forms',
    term: 'Libretto',
    meaning: 'The words and script of an opera.',
  },
  {
    id: 'opera-act',
    domain: 'opera',
    range: 'Forms',
    term: 'Act',
    meaning: 'A major division of an opera. When an act changes, the stage changes or time passes.',
  },
  // Opera — Stage and performance
  {
    id: 'opera-opera-house',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Opera House',
    meaning:
      'A theater built to perform opera, with a stage, an orchestra pit, and several tiers of seats.',
  },
  {
    id: 'opera-orchestra-pit',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Orchestra Pit',
    meaning: 'The sunken space in front of the stage, below floor level, where the orchestra sits.',
  },
  {
    id: 'opera-conductor',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Conductor',
    meaning:
      'The person who leads the whole musical performance, matching the tempo and dynamics of the orchestra and singers. Honored with the title maestro.',
  },
  {
    id: 'opera-prompter',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Prompter',
    meaning:
      'A person hidden in a small box at the front of the stage who cues singers with words and entrances.',
  },
  {
    id: 'opera-surtitles',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Surtitles',
    meaning: 'A translation of the lyrics shown on a screen above or beside the stage.',
  },
  {
    id: 'opera-intermission',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Intermission',
    meaning: 'The break between acts.',
  },
  {
    id: 'opera-bravo',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Bravo / Brava / Bravi',
    meaning:
      'A shout when a performance was good: bravo for a man, brava for a woman, and bravi for several.',
  },
  {
    id: 'opera-regietheater',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Regietheater',
    meaning:
      'A staging in which the director freely reinterprets the work, for example by changing its period or setting. It began in Germany.',
  },
  {
    id: 'opera-repertoire',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Repertoire',
    meaning: 'The list of works a theater or singer has ready to perform.',
  },
  {
    id: 'opera-production',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Production',
    meaning:
      'A staging of a work with a particular direction, sets, and costumes. The same work looks different in each production.',
  },
  {
    id: 'opera-concert-performance',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Concert Performance',
    meaning:
      'A way of performing in which singers and orchestra perform only the music, without sets or acting.',
  },
  {
    id: 'opera-cover',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Cover',
    meaning: 'A singer who learns a role in advance to step in when the lead singer cannot appear.',
  },
  // Opera — Genres and movements
  {
    id: 'opera-opera-seria',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Opera Seria',
    meaning:
      'Serious Italian opera about heroes from myth or history. It was popular in the 18th century and centers on arias.',
  },
  {
    id: 'opera-opera-buffa',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Opera Buffa',
    meaning: 'Italian comic opera that depicts the lives of ordinary people with humor.',
  },
  {
    id: 'opera-bel-canto',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Bel Canto',
    meaning:
      'Meaning "beautiful singing". A singing style that puts smooth, brilliant vocal skill first, and a term for Italian opera of the early 19th century.',
  },
  {
    id: 'opera-verismo',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Verismo',
    meaning:
      'Realist opera from late 19th-century Italy that depicts the intense love and violence of ordinary people.',
  },
  {
    id: 'opera-grand-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Grand Opéra',
    meaning:
      'Large-scale opera popular in 19th-century Paris, with historical stories, lavish staging, and ballet.',
  },
  {
    id: 'opera-singspiel',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Singspiel',
    meaning: 'German-language opera in which dialogue is spoken between the songs.',
  },
  {
    id: 'opera-music-drama',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Musikdrama',
    meaning:
      "Wagner's opera form, in which arias and recitatives are not separated and the music flows without a break.",
  },
  {
    id: 'opera-gesamtkunstwerk',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Gesamtkunstwerk',
    meaning:
      'The idea of an art that unites music, poetry, acting, and visual art. Wagner put it forward as the ideal of opera.',
  },
  {
    id: 'opera-operetta',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Operetta',
    meaning:
      'A light comic opera that mixes dialogue, song, and dance. It is one of the roots of the musical.',
  },
  {
    id: 'opera-baroque-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Baroque Opera',
    meaning:
      'Opera made from the early 17th to the mid-18th century. It often treats myth or ancient history and features highly ornamented singing.',
  },
  {
    id: 'opera-castrato',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Castrato',
    meaning:
      'A male singer castrated before puberty to keep a high voice. A star of Baroque opera, now extinct. Countertenors or mezzo-sopranos sing those roles.',
  },
  {
    id: 'opera-chamber-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Chamber Opera',
    meaning: 'A small-scale opera performed with a few singers and a small ensemble.',
  },
  {
    id: 'opera-zarzuela',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Zarzuela',
    meaning: 'A Spanish musical drama that mixes dialogue, song, and dance.',
  },
];
