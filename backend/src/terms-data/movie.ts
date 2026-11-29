// The movie study terms. Ids are never renamed or removed (backend/test/term-ids.txt pins them).
import type { StudyTerm } from './types.js';

export const MOVIE_TERMS: readonly Readonly<StudyTerm>[] = [
  // Movies — Shooting: shot size, angle, and camera movement
  {
    id: 'movie-long-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Long Shot',
    meaning:
      'A shot that captures a character from far away so the whole body and the surrounding space are visible. It tells you where the character is.',
  },
  {
    id: 'movie-medium-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Medium Shot',
    meaning:
      'A shot that frames a character from about the waist up. Expression and gesture both show, so it is common in dialogue scenes.',
  },
  {
    id: 'movie-close-up',
    domain: 'movie',
    range: 'Shooting',
    term: 'Close-Up',
    meaning:
      'A shot that fills the frame with a face or a single object. It stresses emotion or an important clue.',
  },
  {
    id: 'movie-extreme-close-up',
    domain: 'movie',
    range: 'Shooting',
    term: 'Extreme Close-Up',
    meaning:
      'A shot that fills the frame with only a very small part, such as an eye, lips, or a finger.',
  },
  {
    id: 'movie-over-the-shoulder',
    domain: 'movie',
    range: 'Shooting',
    term: 'Over-the-Shoulder Shot',
    meaning:
      "A shot of one character taken over another's shoulder. It conveys the two facing each other.",
  },
  {
    id: 'movie-pov-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Point-of-View Shot',
    meaning:
      "A shot that shows what a character sees from that character's eye level and direction.",
  },
  {
    id: 'movie-high-angle',
    domain: 'movie',
    range: 'Shooting',
    term: 'High Angle',
    meaning:
      'An angle shot with the camera looking down from above. The character looks small and weak.',
  },
  {
    id: 'movie-low-angle',
    domain: 'movie',
    range: 'Shooting',
    term: 'Low Angle',
    meaning:
      'An angle shot with the camera looking up from below. The character looks big and imposing.',
  },
  {
    id: 'movie-pan',
    domain: 'movie',
    range: 'Shooting',
    term: 'Pan',
    meaning: 'A camera movement that turns the camera head left and right from a fixed position.',
  },
  {
    id: 'movie-tilt',
    domain: 'movie',
    range: 'Shooting',
    term: 'Tilt',
    meaning: 'A camera movement that tilts the camera head up and down from a fixed position.',
  },
  {
    id: 'movie-tracking-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Tracking Shot',
    meaning: 'A shot in which the camera moves on rails or a cart to follow a character.',
  },
  {
    id: 'movie-handheld',
    domain: 'movie',
    range: 'Shooting',
    term: 'Handheld',
    meaning:
      'A way of shooting with the camera held in the hands or on the shoulder. The shaking image gives a sense of presence and unease.',
  },
  {
    id: 'movie-depth-of-field',
    domain: 'movie',
    range: 'Shooting',
    term: 'Depth of Field',
    meaning:
      'The range in front of and behind the focus point that looks sharp. With shallow depth, the background blurs and the character stands out.',
  },
  // Movies — Editing: ways of joining scenes
  {
    id: 'movie-montage',
    domain: 'movie',
    range: 'Editing',
    term: 'Montage',
    meaning: 'An editing technique that joins several scenes to create a new meaning.',
  },
  {
    id: 'movie-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'Cut',
    meaning:
      'The seam that jumps straight from one shot to another. It is the most basic unit of editing.',
  },
  {
    id: 'movie-long-take',
    domain: 'movie',
    range: 'Editing',
    term: 'Long Take',
    meaning:
      'A single shot that runs on for a long time without a cut. It gives the tension of time passing as in real life.',
  },
  {
    id: 'movie-jump-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'Jump Cut',
    meaning: 'An edit that removes the middle of a shot of the same subject so time seems to jump.',
  },
  {
    id: 'movie-dissolve',
    domain: 'movie',
    range: 'Editing',
    term: 'Dissolve',
    meaning:
      'A transition in which the next shot appears overlapped as the previous one slowly fades away.',
  },
  {
    id: 'movie-fade',
    domain: 'movie',
    range: 'Editing',
    term: 'Fade In / Fade Out',
    meaning:
      'A transition in which the image slowly brightens from black, or slowly darkens into black.',
  },
  {
    id: 'movie-cross-cutting',
    domain: 'movie',
    range: 'Editing',
    term: 'Cross-Cutting',
    meaning:
      'An edit that alternates between events happening at the same time in different places. It is used to build tension.',
  },
  {
    id: 'movie-match-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'Match Cut',
    meaning:
      'An edit that joins two shots with similar shapes or movement to change scenes smoothly.',
  },
  {
    id: 'movie-shot-reverse-shot',
    domain: 'movie',
    range: 'Editing',
    term: 'Shot / Reverse Shot',
    meaning:
      'An edit that alternates between two characters in conversation, shot from opposite directions.',
  },
  {
    id: 'movie-180-degree-rule',
    domain: 'movie',
    range: 'Editing',
    term: '180-Degree Rule',
    meaning:
      'A rule of filming from one side of an imaginary line joining two characters. Keeping it prevents confusion about who is on which side.',
  },
  {
    id: 'movie-insert',
    domain: 'movie',
    range: 'Editing',
    term: 'Insert Shot',
    meaning:
      'A short shot inserted mid-scene that shows a detail large, such as a clock, a letter, or a hand.',
  },
  {
    id: 'movie-flashback',
    domain: 'movie',
    range: 'Editing',
    term: 'Flashback',
    meaning: 'An edit that places past scenes among present ones to show what happened earlier.',
  },
  // Movies — Direction and story
  {
    id: 'movie-mise-en-scene',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Mise-en-scène',
    meaning:
      'The arrangement of everything seen within a frame, such as actors, lighting, and props.',
  },
  {
    id: 'movie-screenplay',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Screenplay',
    meaning:
      "A script that sets down scenes, dialogue, and characters' actions in a form suited to filming.",
  },
  {
    id: 'movie-storyboard',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Storyboard',
    meaning: 'Drawings made before shooting that show the framing and movement of each scene.',
  },
  {
    id: 'movie-scene',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Scene',
    meaning: 'One scene that continues in the same place and time.',
  },
  {
    id: 'movie-sequence',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Sequence',
    meaning:
      'A unit in which several scenes together form one event or flow. It can be compared to a chapter in a novel.',
  },
  {
    id: 'movie-blocking',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Blocking',
    meaning: 'Deciding where actors stand and how they move in a scene, in step with the camera.',
  },
  {
    id: 'movie-location',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Location',
    meaning:
      'Shooting in a real street, building, or natural setting rather than on a set, or the place itself.',
  },
  {
    id: 'movie-set',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Set',
    meaning: 'An artificial space built in a studio or outdoors for filming.',
  },
  {
    id: 'movie-macguffin',
    domain: 'movie',
    range: 'Direction and story',
    term: 'MacGuffin',
    meaning:
      'An object or goal that the characters chase and that drives the story, but that is not itself important.',
  },
  {
    id: 'movie-homage',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Homage',
    meaning:
      'Deliberately imitating a scene or composition from an admired director or work as a tribute.',
  },
  {
    id: 'movie-cameo',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Cameo',
    meaning: 'A very brief appearance by a famous person.',
  },
  {
    id: 'movie-film-noir',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Film Noir',
    meaning:
      'A trend from American crime films of the 1940s and 50s. It features dark lighting, cynical heroes, and urban crime.',
  },
  {
    id: 'movie-documentary',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Documentary',
    meaning: 'A film that records and shows real people and events.',
  },
  // Movies — Sound and production
  {
    id: 'movie-diegetic-sound',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Diegetic Sound',
    meaning:
      'Sound from within the story world that the characters can also hear, such as dialogue or a radio.',
  },
  {
    id: 'movie-non-diegetic-sound',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Non-Diegetic Sound',
    meaning:
      'Sound only the audience hears and the characters do not, such as background music or narration.',
  },
  {
    id: 'movie-foley',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Foley',
    meaning:
      'Recording everyday sound effects such as footsteps and rustling clothes separately in a studio to match the picture.',
  },
  {
    id: 'movie-adr',
    domain: 'movie',
    range: 'Sound and production',
    term: 'ADR',
    meaning:
      'Re-recording dialogue in a studio after filming, with the actor matching the picture.',
  },
  {
    id: 'movie-score',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Film Score',
    meaning: 'Music newly composed for the film to support the mood of its scenes.',
  },
  {
    id: 'movie-pre-production',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Pre-Production',
    meaning:
      'The stage before filming in which the script, cast, locations, and schedule are prepared.',
  },
  {
    id: 'movie-post-production',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Post-Production',
    meaning:
      'The stage after filming in which editing, sound, color correction, and effects complete the film.',
  },
  {
    id: 'movie-color-grading',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Color Grading',
    meaning:
      'Adjusting the color and brightness of the footage to unify the mood of the whole film.',
  },
  {
    id: 'movie-vfx',
    domain: 'movie',
    range: 'Sound and production',
    term: 'VFX',
    meaning:
      'Making scenes that are hard to shoot for real with computer graphics, or adding them to the footage.',
  },
  {
    id: 'movie-directors-cut',
    domain: 'movie',
    range: 'Sound and production',
    term: "Director's Cut",
    meaning:
      'A version re-edited as the director originally intended, unlike the theatrical release.',
  },
  {
    id: 'movie-end-credits',
    domain: 'movie',
    range: 'Sound and production',
    term: 'End Credits',
    meaning: 'The part after the film where the names of the people who made it roll by.',
  },
  {
    id: 'movie-post-credits-scene',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Post-Credits Scene',
    meaning:
      'A short scene added in the middle of or after the end credits. It often teases the next installment.',
  },
];
