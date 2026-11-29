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
  {
    id: 'opera-spinto',
    domain: 'opera',
    range: 'Voices',
    term: 'Spinto',
    meaning:
      'A lyric voice with extra weight and power that can push to dramatic climaxes. Puccini heroines often use it.',
  },
  {
    id: 'opera-heldentenor',
    domain: 'opera',
    range: 'Voices',
    term: 'Heldentenor',
    meaning:
      'A heroic tenor with a large, strong voice for Wagner\'s hero roles such as Siegfried.',
  },
  {
    id: 'opera-basso-profundo',
    domain: 'opera',
    range: 'Voices',
    term: 'Basso Profundo',
    meaning:
      'The deepest and most resonant bass voice, singing very low notes with weight.',
  },
  {
    id: 'opera-basso-buffo',
    domain: 'opera',
    range: 'Voices',
    term: 'Basso Buffo',
    meaning:
      'A bass who sings comic roles with quick patter and a lively stage manner.',
  },
  {
    id: 'opera-basso-cantante',
    domain: 'opera',
    range: 'Voices',
    term: 'Basso Cantante',
    meaning:
      'A bass with a smooth, singing line, used for noble or fatherly roles.',
  },
  {
    id: 'opera-bass-baritone',
    domain: 'opera',
    range: 'Voices',
    term: 'Bass-Baritone',
    meaning:
      'A voice between bass and baritone that handles both low and middle-high parts.',
  },
  {
    id: 'opera-verdi-baritone',
    domain: 'opera',
    range: 'Voices',
    term: 'Verdi Baritone',
    meaning:
      'A baritone with a warm, strong upper range for Verdi\'s dramatic father and villain roles.',
  },
  {
    id: 'opera-leggero',
    domain: 'opera',
    range: 'Voices',
    term: 'Leggero',
    meaning:
      'A light, agile voice type that sings fast, delicate passages with ease.',
  },
  {
    id: 'opera-soubrette',
    domain: 'opera',
    range: 'Voices',
    term: 'Soubrette',
    meaning:
      'A light soprano who sings lively, charming young maids and comic parts.',
  },
  {
    id: 'opera-dramatic-coloratura',
    domain: 'opera',
    range: 'Voices',
    term: 'Dramatic Coloratura',
    meaning:
      'A soprano who joins powerful volume with the agility of a coloratura.',
  },
  {
    id: 'opera-lyric-coloratura',
    domain: 'opera',
    range: 'Voices',
    term: 'Lyric Coloratura',
    meaning:
      'A light, flexible soprano who sings high, ornamented lines smoothly.',
  },
  {
    id: 'opera-fach',
    domain: 'opera',
    range: 'Voices',
    term: 'Fach',
    meaning:
      'The German word for a singer\'s voice category, set by range, weight, and color, which guides role choice.',
  },
  {
    id: 'opera-passaggio',
    domain: 'opera',
    range: 'Voices',
    term: 'Passaggio',
    meaning:
      'The transition area where the voice changes from one register to the next.',
  },
  {
    id: 'opera-head-voice',
    domain: 'opera',
    range: 'Voices',
    term: 'Head Voice',
    meaning:
      'The higher register, felt resonating in the head, used for upper notes.',
  },
  {
    id: 'opera-chest-voice',
    domain: 'opera',
    range: 'Voices',
    term: 'Chest Voice',
    meaning:
      'The lower register, felt resonating in the chest, with a fuller, heavier sound.',
  },
  {
    id: 'opera-falsetto',
    domain: 'opera',
    range: 'Voices',
    term: 'Falsetto',
    meaning:
      'A light, high way of singing above the normal range, mostly used by men.',
  },
  {
    id: 'opera-vibrato',
    domain: 'opera',
    range: 'Voices',
    term: 'Vibrato',
    meaning:
      'A small, even wavering of pitch that gives the voice warmth and carries it in a large hall.',
  },
  {
    id: 'opera-messa-di-voce',
    domain: 'opera',
    range: 'Voices',
    term: 'Messa di Voce',
    meaning:
      'A vocal technique of swelling a held note from soft to loud and back to soft.',
  },
  {
    id: 'opera-appoggio',
    domain: 'opera',
    range: 'Voices',
    term: 'Appoggio',
    meaning:
      'The Italian technique of breath support that keeps the sound steady and free.',
  },
  {
    id: 'opera-tessitura',
    domain: 'opera',
    range: 'Voices',
    term: 'Tessitura',
    meaning:
      'The range in which most notes of a role lie, which matters more for comfort than the highest note.',
  },
  {
    id: 'opera-squillo',
    domain: 'opera',
    range: 'Voices',
    term: 'Squillo',
    meaning:
      'The ringing brightness in a voice that lets it cut through the orchestra.',
  },
  {
    id: 'opera-sopranist',
    domain: 'opera',
    range: 'Voices',
    term: 'Sopranist',
    meaning:
      'A male singer who can sing in the soprano range, higher than a countertenor.',
  },
  {
    id: 'opera-haute-contre',
    domain: 'opera',
    range: 'Voices',
    term: 'Haute-Contre',
    meaning:
      'A high French tenor voice of the Baroque, used in Rameau\'s operas.',
  },
  {
    id: 'opera-comprimario',
    domain: 'opera',
    range: 'Voices',
    term: 'Comprimario',
    meaning:
      'A singer of small supporting roles, such as a servant or messenger.',
  },
  {
    id: 'opera-chorus-voice',
    domain: 'opera',
    range: 'Voices',
    term: 'Chorus Voice',
    meaning:
      'A singer in the opera chorus, who blends with others rather than standing out as a soloist.',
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
  {
    id: 'opera-scena',
    domain: 'opera',
    range: 'Forms',
    term: 'Scena',
    meaning:
      'A dramatic scene mixing recitative, arioso, and aria, building to a climax.',
  },
  {
    id: 'opera-cavatina',
    domain: 'opera',
    range: 'Forms',
    term: 'Cavatina',
    meaning:
      'A short, simple solo song, often a character\'s first entrance.',
  },
  {
    id: 'opera-arioso',
    domain: 'opera',
    range: 'Forms',
    term: 'Arioso',
    meaning:
      'A style between recitative and aria, more melodic than speech but freer than a full aria.',
  },
  {
    id: 'opera-romanza',
    domain: 'opera',
    range: 'Forms',
    term: 'Romanza',
    meaning:
      'A tender, simple song of sentiment, often a love song.',
  },
  {
    id: 'opera-cantabile',
    domain: 'opera',
    range: 'Forms',
    term: 'Cantabile',
    meaning:
      'A smooth, singing slow section, such as the first part of a two-part aria.',
  },
  {
    id: 'opera-strophic-aria',
    domain: 'opera',
    range: 'Forms',
    term: 'Strophic Aria',
    meaning:
      'An aria that repeats the same music for each verse of text.',
  },
  {
    id: 'opera-rondo-aria',
    domain: 'opera',
    range: 'Forms',
    term: 'Rondo Aria',
    meaning:
      'A slow-to-fast aria in two parts, popular in the 18th and early 19th centuries.',
  },
  {
    id: 'opera-mad-scene',
    domain: 'opera',
    range: 'Forms',
    term: 'Mad Scene',
    meaning:
      'A scene where a character loses their mind, giving the singer room for dazzling vocal display.',
  },
  {
    id: 'opera-love-duet',
    domain: 'opera',
    range: 'Forms',
    term: 'Love Duet',
    meaning:
      'A duet in which two lovers declare their feelings, often a high point of the work.',
  },
  {
    id: 'opera-trio',
    domain: 'opera',
    range: 'Forms',
    term: 'Trio',
    meaning:
      'A piece for three solo voices.',
  },
  {
    id: 'opera-quartet',
    domain: 'opera',
    range: 'Forms',
    term: 'Quartet',
    meaning:
      'A piece for four solo voices, such as the quartet in Verdi\'s Rigoletto.',
  },
  {
    id: 'opera-quintet',
    domain: 'opera',
    range: 'Forms',
    term: 'Quintet',
    meaning:
      'A piece for five solo voices.',
  },
  {
    id: 'opera-sextet',
    domain: 'opera',
    range: 'Forms',
    term: 'Sextet',
    meaning:
      'A piece for six solo voices.',
  },
  {
    id: 'opera-finale',
    domain: 'opera',
    range: 'Forms',
    term: 'Finale',
    meaning:
      'The closing section of an act, often a large ensemble that builds in speed and excitement.',
  },
  {
    id: 'opera-stretta',
    domain: 'opera',
    range: 'Forms',
    term: 'Stretta',
    meaning:
      'A fast, exciting closing section that speeds up to end a scene or an act.',
  },
  {
    id: 'opera-concertato',
    domain: 'opera',
    range: 'Forms',
    term: 'Concertato',
    meaning:
      'An ensemble in which several characters sing different words and feelings at once over the orchestra.',
  },
  {
    id: 'opera-number-opera',
    domain: 'opera',
    range: 'Forms',
    term: 'Number Opera',
    meaning:
      'An opera built from separate numbers such as arias and ensembles, with recitative between them.',
  },
  {
    id: 'opera-through-composed-opera',
    domain: 'opera',
    range: 'Forms',
    term: 'Through-Composed Opera',
    meaning:
      'An opera with continuous music, not divided into separate numbers.',
  },
  {
    id: 'opera-secco-recitative',
    domain: 'opera',
    range: 'Forms',
    term: 'Secco Recitative',
    meaning:
      'Recitative accompanied only by a keyboard and cello, so it moves like quick speech.',
  },
  {
    id: 'opera-accompanied-recitative',
    domain: 'opera',
    range: 'Forms',
    term: 'Accompanied Recitative',
    meaning:
      'Recitative backed by the orchestra, used for moments of high drama.',
  },
  {
    id: 'opera-sinfonia',
    domain: 'opera',
    range: 'Forms',
    term: 'Sinfonia',
    meaning:
      'An orchestral piece at the start of an opera or between scenes.',
  },
  {
    id: 'opera-cadenza',
    domain: 'opera',
    range: 'Forms',
    term: 'Cadenza',
    meaning:
      'A showy passage for the singer alone, near the end of an aria, often improvised or ornamented.',
  },
  {
    id: 'opera-ballet-interlude',
    domain: 'opera',
    range: 'Forms',
    term: 'Ballet Interlude',
    meaning:
      'A dance section placed inside an opera, especially expected in French grand opera.',
  },
  {
    id: 'opera-entr-acte',
    domain: 'opera',
    range: 'Forms',
    term: 'Entr\'acte',
    meaning:
      'Music played between acts while the scene changes.',
  },
  {
    id: 'opera-tempo-di-mezzo',
    domain: 'opera',
    range: 'Forms',
    term: 'Tempo di Mezzo',
    meaning:
      'The middle section of an aria form that links the slow part to the fast ending.',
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
  {
    id: 'opera-librettist',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Librettist',
    meaning:
      'The writer of the libretto, the text that the composer sets to music.',
  },
  {
    id: 'opera-stage-director',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Stage Director',
    meaning:
      'The person who shapes the staging, acting, and movement of the singers.',
  },
  {
    id: 'opera-set-designer',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Set Designer',
    meaning:
      'The designer who creates the scenery and the look of the stage.',
  },
  {
    id: 'opera-costume-designer',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Costume Designer',
    meaning:
      'The designer who plans and makes the costumes.',
  },
  {
    id: 'opera-choreographer',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Choreographer',
    meaning:
      'The person who creates the dance and movement in a production.',
  },
  {
    id: 'opera-chorus-master',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Chorus Master',
    meaning:
      'The person who trains the chorus and prepares it for performance.',
  },
  {
    id: 'opera-repetiteur',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Repetiteur',
    meaning:
      'A pianist and coach who rehearses singers and teaches them their roles.',
  },
  {
    id: 'opera-stage-manager',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Stage Manager',
    meaning:
      'The person who runs the performance backstage and calls the cues.',
  },
  {
    id: 'opera-supernumerary',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Supernumerary',
    meaning:
      'A non-singing extra who appears on stage, such as a soldier or villager.',
  },
  {
    id: 'opera-dress-rehearsal',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Dress Rehearsal',
    meaning:
      'The final full rehearsal in costume and with the set, before opening.',
  },
  {
    id: 'opera-sitzprobe',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Sitzprobe',
    meaning:
      'A rehearsal where singers and orchestra first play together, seated, without staging.',
  },
  {
    id: 'opera-piano-rehearsal',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Piano Rehearsal',
    meaning:
      'A rehearsal in which a pianist stands in for the orchestra.',
  },
  {
    id: 'opera-premiere',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Premiere',
    meaning:
      'The first performance of a work or of a new production.',
  },
  {
    id: 'opera-curtain-call',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Curtain Call',
    meaning:
      'The bows taken by the cast at the end of a performance.',
  },
  {
    id: 'opera-encore',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Encore',
    meaning:
      'A repeat of a piece, called for by the audience applause.',
  },
  {
    id: 'opera-standing-ovation',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Standing Ovation',
    meaning:
      'Applause given by an audience standing up to honor a performance.',
  },
  {
    id: 'opera-box-seat',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Box Seat',
    meaning:
      'A seat in a small private compartment at the side of the auditorium.',
  },
  {
    id: 'opera-stalls',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Stalls',
    meaning:
      'The seats on the ground floor close to the stage.',
  },
  {
    id: 'opera-dress-circle',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Dress Circle',
    meaning:
      'The first balcony level above the stalls, often with good views.',
  },
  {
    id: 'opera-gallery',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Gallery',
    meaning:
      'The highest and cheapest seats in the house, often called the gods.',
  },
  {
    id: 'opera-opera-festival',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Opera Festival',
    meaning:
      'A season of opera held at a set time and place, such as Glyndebourne or Bayreuth.',
  },
  {
    id: 'opera-season',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Season',
    meaning:
      'The set of productions an opera company presents over a year.',
  },
  {
    id: 'opera-revival',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Revival',
    meaning:
      'A new run of an earlier production, often with a new cast.',
  },
  {
    id: 'opera-understudy',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Understudy',
    meaning:
      'A performer who learns a role to take over if the main singer cannot perform.',
  },
  {
    id: 'opera-opera-glasses',
    domain: 'opera',
    range: 'Stage and performance',
    term: 'Opera Glasses',
    meaning:
      'Small binoculars used to see the singers and stage details.',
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
  {
    id: 'opera-opera-semiseria',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Opera Semiseria',
    meaning:
      'An Italian opera mixing serious and comic elements, popular in the early 19th century.',
  },
  {
    id: 'opera-dramma-giocoso',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Dramma Giocoso',
    meaning:
      'A \'jocular drama\' that mixes comic and serious characters, as in Mozart\'s Don Giovanni.',
  },
  {
    id: 'opera-opera-comique',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Opera Comique',
    meaning:
      'A French opera with spoken dialogue, not always comic in tone.',
  },
  {
    id: 'opera-tragedie-lyrique',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Tragedie Lyrique',
    meaning:
      'The serious French court opera of the 17th and 18th centuries, with dance and chorus, by Lully and Rameau.',
  },
  {
    id: 'opera-dramma-per-musica',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Dramma per Musica',
    meaning:
      'The early Italian term for a drama set to music, used for Baroque operas.',
  },
  {
    id: 'opera-masque',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Masque',
    meaning:
      'An English court entertainment of song, dance, and spectacle that fed into English opera.',
  },
  {
    id: 'opera-ballad-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Ballad Opera',
    meaning:
      'An English comic play with spoken dialogue and popular songs, such as The Beggar\'s Opera.',
  },
  {
    id: 'opera-rescue-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Rescue Opera',
    meaning:
      'A late 18th-century genre in which the hero or heroine is saved from danger, as in Beethoven\'s Fidelio.',
  },
  {
    id: 'opera-romantic-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Romantic Opera',
    meaning:
      'Opera of the 19th century that stresses emotion, nature, and the supernatural.',
  },
  {
    id: 'opera-risorgimento-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Risorgimento Opera',
    meaning:
      'Italian opera of the mid-19th century whose stories carried hopes of national unity.',
  },
  {
    id: 'opera-wagnerian-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Wagnerian Opera',
    meaning:
      'The grand, continuous style of Richard Wagner, with leitmotifs and a heavy orchestra.',
  },
  {
    id: 'opera-russian-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Russian Opera',
    meaning:
      'Opera by composers such as Glinka, Mussorgsky, and Tchaikovsky, using Russian history and folk music.',
  },
  {
    id: 'opera-czech-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Czech Opera',
    meaning:
      'National opera of Bohemia, by composers such as Smetana, Dvorak, and Janacek.',
  },
  {
    id: 'opera-genero-chico',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Genero Chico',
    meaning:
      'A short, light Spanish stage form of the late 19th century, related to zarzuela.',
  },
  {
    id: 'opera-opera-bouffe',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Opera Bouffe',
    meaning:
      'A light, satirical French comic opera, made famous by Offenbach.',
  },
  {
    id: 'opera-opera-ballet',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Opera-Ballet',
    meaning:
      'A French Baroque form where dance and song matter more than a strong plot.',
  },
  {
    id: 'opera-pasticcio',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Pasticcio',
    meaning:
      'An opera assembled from the music of several composers.',
  },
  {
    id: 'opera-florentine-camerata',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Florentine Camerata',
    meaning:
      'A group of thinkers in Florence around 1600 whose ideas helped create opera.',
  },
  {
    id: 'opera-monody',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Monody',
    meaning:
      'Solo song with simple instrument accompaniment, the style that early opera grew from.',
  },
  {
    id: 'opera-minimalist-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Minimalist Opera',
    meaning:
      'Opera built on repeated patterns and slow change, as in Philip Glass\'s Einstein on the Beach.',
  },
  {
    id: 'opera-contemporary-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Contemporary Opera',
    meaning:
      'New opera of the present day, using modern music, themes, and staging.',
  },
  {
    id: 'opera-opera-film',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Opera Film',
    meaning:
      'A filmed opera made for the screen, often with real locations.',
  },
  {
    id: 'opera-rock-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Rock Opera',
    meaning:
      'A stage work that tells a story through rock music, as in Tommy.',
  },
  {
    id: 'opera-peking-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Peking Opera',
    meaning:
      'A Chinese form that mixes song, speech, acrobatics, and mime with stylized costume and makeup.',
  },
  {
    id: 'opera-neoclassical-opera',
    domain: 'opera',
    range: 'Genres and movements',
    term: 'Neoclassical Opera',
    meaning:
      'Opera of the 20th century that returns to clear forms and the spirit of 18th-century music, as in Stravinsky\'s The Rake\'s Progress.',
  },
];
