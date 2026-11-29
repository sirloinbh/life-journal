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
  {
    id: 'movie-wide-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Wide Shot',
    meaning:
      'A shot that shows a character and a good part of the setting, a little closer than a long shot. It keeps the person and the place in balance.',
  },
  {
    id: 'movie-establishing-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Establishing Shot',
    meaning:
      'A shot, usually wide, that opens a scene to show where and when it happens. The audience gets its bearings before the action starts.',
  },
  {
    id: 'movie-full-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Full Shot',
    meaning:
      'A shot that frames a character from head to toe. Posture and costume are fully visible.',
  },
  {
    id: 'movie-cowboy-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Cowboy Shot',
    meaning:
      'A shot that frames a character from about mid-thigh up. It leaves room for a hand reaching toward a holster or a tool.',
  },
  {
    id: 'movie-two-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Two-Shot',
    meaning: 'A shot that holds two characters in the same frame. It stresses their relationship.',
  },
  {
    id: 'movie-group-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Group Shot',
    meaning:
      'A shot that gathers three or more characters in one frame. It shows who stands near whom.',
  },
  {
    id: 'movie-dutch-angle',
    domain: 'movie',
    range: 'Shooting',
    term: 'Dutch Angle',
    meaning:
      'A shot with the camera tilted so the horizon runs diagonally. It suggests unease or a world out of balance.',
  },
  {
    id: 'movie-birds-eye-view',
    domain: 'movie',
    range: 'Shooting',
    term: "Bird's-Eye View",
    meaning: 'A shot taken straight down from high above. People look like small pieces on a map.',
  },
  {
    id: 'movie-worms-eye-view',
    domain: 'movie',
    range: 'Shooting',
    term: "Worm's-Eye View",
    meaning:
      'A shot taken from the ground looking straight up. It makes people and buildings loom.',
  },
  {
    id: 'movie-eye-level-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Eye-Level Shot',
    meaning:
      "A shot with the camera at the height of a person's eyes. It feels neutral and natural.",
  },
  {
    id: 'movie-aerial-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Aerial Shot',
    meaning:
      'A shot taken from the air, from a helicopter or a drone. It shows large landscapes and long chases.',
  },
  {
    id: 'movie-dolly-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Dolly Shot',
    meaning:
      'A shot where the camera rides on a wheeled cart that moves smoothly toward, away from, or beside the subject.',
  },
  {
    id: 'movie-dolly-zoom',
    domain: 'movie',
    range: 'Shooting',
    term: 'Dolly Zoom',
    meaning:
      'A shot that moves the camera one way while the lens zooms the other way. The background seems to stretch or squeeze, which creates dizziness.',
  },
  {
    id: 'movie-zoom',
    domain: 'movie',
    range: 'Shooting',
    term: 'Zoom',
    meaning:
      'A change of the lens focal length that makes the subject look nearer or farther without moving the camera.',
  },
  {
    id: 'movie-crane-shot',
    domain: 'movie',
    range: 'Shooting',
    term: 'Crane Shot',
    meaning:
      'A shot taken from a camera mounted on a crane arm. It can rise, sink, or sweep over a scene.',
  },
  {
    id: 'movie-steadicam',
    domain: 'movie',
    range: 'Shooting',
    term: 'Steadicam',
    meaning:
      'A body-mounted stabilizer that lets an operator walk with the camera and still get smooth footage.',
  },
  {
    id: 'movie-whip-pan',
    domain: 'movie',
    range: 'Shooting',
    term: 'Whip Pan',
    meaning: 'A very fast pan that blurs the image. It links two spots or adds a jolt of surprise.',
  },
  {
    id: 'movie-rack-focus',
    domain: 'movie',
    range: 'Shooting',
    term: 'Rack Focus',
    meaning:
      "A change of focus during a shot, moving sharpness from one subject to another. It steers the viewer's attention.",
  },
  {
    id: 'movie-deep-focus',
    domain: 'movie',
    range: 'Shooting',
    term: 'Deep Focus',
    meaning:
      'A look in which near and far objects are all sharp at once. The viewer can read action at every distance.',
  },
  {
    id: 'movie-shallow-focus',
    domain: 'movie',
    range: 'Shooting',
    term: 'Shallow Focus',
    meaning:
      'A look in which only the subject is sharp and the rest is blurred. It isolates a character.',
  },
  {
    id: 'movie-lens-flare',
    domain: 'movie',
    range: 'Shooting',
    term: 'Lens Flare',
    meaning:
      'Streaks or rings of light made when a strong light source hits the lens directly. It can add a feeling of warmth or realism.',
  },
  {
    id: 'movie-anamorphic',
    domain: 'movie',
    range: 'Shooting',
    term: 'Anamorphic',
    meaning:
      'A lens format that squeezes a wide picture onto the film and spreads it out when shown. It gives a wide frame with oval blurs and streaky flares.',
  },
  {
    id: 'movie-aspect-ratio',
    domain: 'movie',
    range: 'Shooting',
    term: 'Aspect Ratio',
    meaning:
      "The proportion of the picture's width to its height, such as 1.85:1 or 2.39:1. It shapes how the frame feels.",
  },
  {
    id: 'movie-high-key-lighting',
    domain: 'movie',
    range: 'Shooting',
    term: 'High-Key Lighting',
    meaning:
      'A bright, even lighting style with few dark shadows. It suits comedies and light moods.',
  },
  {
    id: 'movie-low-key-lighting',
    domain: 'movie',
    range: 'Shooting',
    term: 'Low-Key Lighting',
    meaning:
      'A lighting style with strong contrast and large dark areas. It suits mystery and tension.',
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
  {
    id: 'movie-continuity-editing',
    domain: 'movie',
    range: 'Editing',
    term: 'Continuity Editing',
    meaning:
      'An editing style that cuts shots together so time and space feel smooth and unbroken. The viewer does not notice the joins.',
  },
  {
    id: 'movie-eyeline-match',
    domain: 'movie',
    range: 'Editing',
    term: 'Eyeline Match',
    meaning:
      'A cut from a character looking at something to the thing being looked at. It joins the person and the view.',
  },
  {
    id: 'movie-graphic-match',
    domain: 'movie',
    range: 'Editing',
    term: 'Graphic Match',
    meaning:
      'A cut that links two shots with similar shapes, colors, or positions, so the eye carries over from one to the next.',
  },
  {
    id: 'movie-cutaway',
    domain: 'movie',
    range: 'Editing',
    term: 'Cutaway',
    meaning:
      'A cut to something outside the main action, then back. It adds detail or hides an edit.',
  },
  {
    id: 'movie-reaction-shot',
    domain: 'movie',
    range: 'Editing',
    term: 'Reaction Shot',
    meaning:
      "A shot of a character's face as they respond to what just happened. It shows how an event lands.",
  },
  {
    id: 'movie-smash-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'Smash Cut',
    meaning:
      'A sudden cut between two very different scenes, with no transition. It startles or makes a joke.',
  },
  {
    id: 'movie-l-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'L-Cut',
    meaning:
      'An edit where the picture changes to the next scene while the sound of the previous scene keeps playing for a moment. It makes the move feel smooth.',
  },
  {
    id: 'movie-j-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'J-Cut',
    meaning:
      'An edit where the sound of the next scene starts before its picture arrives. It pulls the viewer forward into the new scene.',
  },
  {
    id: 'movie-wipe',
    domain: 'movie',
    range: 'Editing',
    term: 'Wipe',
    meaning:
      'A transition where one image pushes across the screen and replaces another, often with a visible edge.',
  },
  {
    id: 'movie-iris',
    domain: 'movie',
    range: 'Editing',
    term: 'Iris',
    meaning:
      'A transition or framing effect where a circle opens or closes on the picture. It is common in silent films.',
  },
  {
    id: 'movie-freeze-frame',
    domain: 'movie',
    range: 'Editing',
    term: 'Freeze Frame',
    meaning:
      'A moment where the picture stops on a single frame. It marks an ending or a key moment.',
  },
  {
    id: 'movie-slow-motion',
    domain: 'movie',
    range: 'Editing',
    term: 'Slow Motion',
    meaning:
      'Footage played slower than real time. It stretches a moment to show detail or feeling.',
  },
  {
    id: 'movie-fast-motion',
    domain: 'movie',
    range: 'Editing',
    term: 'Fast Motion',
    meaning: 'Footage played faster than real time. It compresses long events or adds comedy.',
  },
  {
    id: 'movie-time-lapse',
    domain: 'movie',
    range: 'Editing',
    term: 'Time-Lapse',
    meaning:
      'A technique that takes a frame every few seconds or minutes, so slow change appears fast when played back.',
  },
  {
    id: 'movie-split-screen',
    domain: 'movie',
    range: 'Editing',
    term: 'Split Screen',
    meaning:
      'A picture divided into two or more parts, each showing a different image at the same time.',
  },
  {
    id: 'movie-parallel-editing',
    domain: 'movie',
    range: 'Editing',
    term: 'Parallel Editing',
    meaning:
      'Cutting between two or more scenes that are happening in separate places, to compare them or build a link.',
  },
  {
    id: 'movie-elliptical-editing',
    domain: 'movie',
    range: 'Editing',
    term: 'Elliptical Editing',
    meaning:
      'Leaving out parts of an action or time on purpose so the story jumps ahead and the viewer fills the gap.',
  },
  {
    id: 'movie-rough-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'Rough Cut',
    meaning: 'An early version of an edit that puts the shots in order but is not yet polished.',
  },
  {
    id: 'movie-final-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'Final Cut',
    meaning: 'The finished edit that is locked and approved for release.',
  },
  {
    id: 'movie-assembly-cut',
    domain: 'movie',
    range: 'Editing',
    term: 'Assembly Cut',
    meaning:
      'The first stage of editing, where all the usable footage is simply joined in script order.',
  },
  {
    id: 'movie-pacing',
    domain: 'movie',
    range: 'Editing',
    term: 'Pacing',
    meaning:
      'The speed at which scenes and shots follow each other. It controls how fast or slow the film feels.',
  },
  {
    id: 'movie-cutting-on-action',
    domain: 'movie',
    range: 'Editing',
    term: 'Cutting on Action',
    meaning:
      'Cutting in the middle of a movement so the motion carries across the join and the edit goes unnoticed.',
  },
  {
    id: 'movie-bookend',
    domain: 'movie',
    range: 'Editing',
    term: 'Bookend',
    meaning: 'A structure that opens and closes the film with a similar scene or image.',
  },
  {
    id: 'movie-intercut',
    domain: 'movie',
    range: 'Editing',
    term: 'Intercut',
    meaning:
      'To alternate between two lines of action inside one scene, for example a phone call cutting between the two callers.',
  },
  {
    id: 'movie-transition',
    domain: 'movie',
    range: 'Editing',
    term: 'Transition',
    meaning:
      'Any device that moves the film from one shot or scene to the next, such as a cut, fade, or wipe.',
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
  {
    id: 'movie-three-act-structure',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Three-Act Structure',
    meaning: 'A common story shape of setup, confrontation, and resolution.',
  },
  {
    id: 'movie-inciting-incident',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Inciting Incident',
    meaning:
      "The event early in the story that disrupts the hero's normal life and starts the main plot.",
  },
  {
    id: 'movie-plot-twist',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Plot Twist',
    meaning: 'An unexpected turn that changes what the audience thought was going on.',
  },
  {
    id: 'movie-red-herring',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Red Herring',
    meaning: 'A false clue that leads the audience to the wrong conclusion.',
  },
  {
    id: 'movie-cliffhanger',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Cliffhanger',
    meaning: 'An ending that leaves a crucial question open to make people want what comes next.',
  },
  {
    id: 'movie-subplot',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Subplot',
    meaning: 'A secondary story that runs beside the main plot and often adds depth to it.',
  },
  {
    id: 'movie-protagonist',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Protagonist',
    meaning: 'The central character whose goal and choices drive the story.',
  },
  {
    id: 'movie-antagonist',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Antagonist',
    meaning: 'The character or force that opposes the protagonist.',
  },
  {
    id: 'movie-anti-hero',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Anti-Hero',
    meaning:
      'A lead character who lacks the usual heroic qualities, such as a thief or a cynic, yet still holds the story.',
  },
  {
    id: 'movie-voice-over',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Voice-Over',
    meaning:
      'A voice heard over the picture that does not come from a character on screen, often a narrator.',
  },
  {
    id: 'movie-breaking-the-fourth-wall',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Breaking the Fourth Wall',
    meaning: 'A character speaks to or acknowledges the audience directly.',
  },
  {
    id: 'movie-unreliable-narrator',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Unreliable Narrator',
    meaning:
      'A storyteller whose account cannot be fully trusted, so the viewer must question what is shown.',
  },
  {
    id: 'movie-in-medias-res',
    domain: 'movie',
    range: 'Direction and story',
    term: 'In Medias Res',
    meaning: 'Starting the story in the middle of the action instead of at the beginning.',
  },
  {
    id: 'movie-flash-forward',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Flash-Forward',
    meaning: 'A scene that jumps ahead to a later time in the story.',
  },
  {
    id: 'movie-non-linear-narrative',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Non-Linear Narrative',
    meaning: 'A story told out of chronological order.',
  },
  {
    id: 'movie-genre',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Genre',
    meaning: 'A category of films with shared conventions, such as western, horror, or romance.',
  },
  {
    id: 'movie-auteur',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Auteur',
    meaning:
      'A director seen as the main creative author of a film, whose personal style is visible across their work.',
  },
  {
    id: 'movie-new-wave',
    domain: 'movie',
    range: 'Direction and story',
    term: 'New Wave',
    meaning:
      'A group of films from a time and place that broke from older habits, such as the French New Wave of the late 1950s.',
  },
  {
    id: 'movie-neorealism',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Neorealism',
    meaning:
      'A postwar Italian style that used real locations, ordinary people, and everyday problems.',
  },
  {
    id: 'movie-german-expressionism',
    domain: 'movie',
    range: 'Direction and story',
    term: 'German Expressionism',
    meaning:
      'A 1920s German style with distorted sets and strong shadows that express inner feelings.',
  },
  {
    id: 'movie-blockbuster',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Blockbuster',
    meaning:
      'A big-budget film made to draw a very large audience, often released with a huge marketing push.',
  },
  {
    id: 'movie-independent-film',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Independent Film',
    meaning:
      'A film made outside the major studio system, usually with a smaller budget and more freedom.',
  },
  {
    id: 'movie-remake',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Remake',
    meaning: 'A new version of an earlier film.',
  },
  {
    id: 'movie-sequel',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Sequel',
    meaning: 'A film that continues the story of an earlier one.',
  },
  {
    id: 'movie-prequel',
    domain: 'movie',
    range: 'Direction and story',
    term: 'Prequel',
    meaning: 'A film that tells events that happened before an earlier film.',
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
  {
    id: 'movie-sound-design',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Sound Design',
    meaning:
      'The planning and creation of all non-musical sounds in a film, from footsteps to creatures.',
  },
  {
    id: 'movie-sound-effects',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Sound Effects',
    meaning:
      'Sounds added to a scene that are not speech or music, such as a door slam or an explosion.',
  },
  {
    id: 'movie-ambient-sound',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Ambient Sound',
    meaning:
      'The background noise of a place, such as wind or street noise. It makes a setting feel real.',
  },
  {
    id: 'movie-room-tone',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Room Tone',
    meaning: 'The quiet sound of an empty room recorded on set. Editors use it to fill gaps.',
  },
  {
    id: 'movie-sound-mixing',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Sound Mixing',
    meaning: 'Balancing dialogue, music, and effects into the final soundtrack.',
  },
  {
    id: 'movie-soundtrack',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Soundtrack',
    meaning: 'All the recorded sound of a film, or the music album released from it.',
  },
  {
    id: 'movie-needle-drop',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Needle Drop',
    meaning: 'The use of an existing song in a film, instead of music written for it.',
  },
  {
    id: 'movie-leitmotif',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Leitmotif',
    meaning: 'A short musical theme tied to a character or idea that returns each time it appears.',
  },
  {
    id: 'movie-dubbing',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Dubbing',
    meaning:
      'Replacing the original spoken dialogue with a recording in another language or a new take.',
  },
  {
    id: 'movie-subtitles',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Subtitles',
    meaning: 'Written text on the picture that translates or transcribes the dialogue.',
  },
  {
    id: 'movie-producer',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Producer',
    meaning: 'The person who organizes the money, people, and schedule needed to make a film.',
  },
  {
    id: 'movie-executive-producer',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Executive Producer',
    meaning:
      'A producer who usually provides funding or high-level backing rather than daily management.',
  },
  {
    id: 'movie-cinematographer',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Cinematographer',
    meaning: 'The head of the camera and lighting team, also called the director of photography.',
  },
  {
    id: 'movie-production-designer',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Production Designer',
    meaning: 'The person in charge of the overall look of the sets, props, and locations.',
  },
  {
    id: 'movie-costume-design',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Costume Design',
    meaning: 'The design of the clothes characters wear, which tells about their role and time.',
  },
  {
    id: 'movie-makeup-and-prosthetics',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Makeup and Prosthetics',
    meaning: "Face and body makeup plus shaped pieces that change an actor's appearance.",
  },
  {
    id: 'movie-stunt',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Stunt',
    meaning: 'A dangerous action performed by a trained stunt performer in place of an actor.',
  },
  {
    id: 'movie-practical-effects',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Practical Effects',
    meaning:
      'Effects made physically on set, such as models, explosions, and makeup, instead of by computer.',
  },
  {
    id: 'movie-cgi',
    domain: 'movie',
    range: 'Sound and production',
    term: 'CGI',
    meaning: 'Computer-generated imagery: images made or changed with computer graphics.',
  },
  {
    id: 'movie-green-screen',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Green Screen',
    meaning: 'A background of solid green that is later replaced with other images.',
  },
  {
    id: 'movie-motion-capture',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Motion Capture',
    meaning: "Recording an actor's movements with sensors so they can drive a digital character.",
  },
  {
    id: 'movie-principal-photography',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Principal Photography',
    meaning: 'The main period of shooting when the key scenes with the cast are filmed.',
  },
  {
    id: 'movie-dailies',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Dailies',
    meaning: 'The raw footage of each shooting day, reviewed by the team soon after.',
  },
  {
    id: 'movie-call-sheet',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Call Sheet',
    meaning:
      'A daily schedule that tells the cast and crew when and where to be and what scenes will be shot.',
  },
  {
    id: 'movie-wrap',
    domain: 'movie',
    range: 'Sound and production',
    term: 'Wrap',
    meaning: 'The end of shooting for a day or for the whole film.',
  },
];
