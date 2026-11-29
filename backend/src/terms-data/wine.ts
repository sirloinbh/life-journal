// The wine study terms. Ids are never renamed or removed (backend/test/term-ids.txt pins them).
import type { StudyTerm } from './types.js';

export const WINE_TERMS: readonly Readonly<StudyTerm>[] = [
  // Wine — Grapes: names of grape varieties
  {
    id: 'wine-cabernet-sauvignon',
    domain: 'wine',
    range: 'Grapes',
    term: 'Cabernet Sauvignon',
    meaning:
      'A thick-skinned red grape with firm tannins and dark fruit notes such as blackcurrant. It softens the longer it ages.',
  },
  {
    id: 'wine-merlot',
    domain: 'wine',
    range: 'Grapes',
    term: 'Merlot',
    meaning:
      'A red grape with softer tannins than Cabernet Sauvignon and round, plum-like fruit. It is often blended with it in Bordeaux.',
  },
  {
    id: 'wine-pinot-noir',
    domain: 'wine',
    range: 'Grapes',
    term: 'Pinot Noir',
    meaning:
      'A thin-skinned red grape that gives pale color and low tannin. Known for cherry and strawberry notes and delicate flavor, it grows best in cool places.',
  },
  {
    id: 'wine-syrah',
    domain: 'wine',
    range: 'Grapes',
    term: 'Syrah / Shiraz',
    meaning:
      'A red grape with deep color and peppery spice notes. It is called Shiraz in Australia.',
  },
  {
    id: 'wine-grenache',
    domain: 'wine',
    range: 'Grapes',
    term: 'Grenache / Garnacha',
    meaning:
      'A red grape that thrives in hot, dry places, giving high alcohol and rich red fruit flavor. It is called Garnacha in Spain.',
  },
  {
    id: 'wine-sangiovese',
    domain: 'wine',
    range: 'Grapes',
    term: 'Sangiovese',
    meaning:
      'The signature red grape of Tuscany, Italy, with high acidity and cherry and herb notes.',
  },
  {
    id: 'wine-nebbiolo',
    domain: 'wine',
    range: 'Grapes',
    term: 'Nebbiolo',
    meaning:
      'A red grape from Piedmont, Italy. Pale in color but strong in tannin and acidity, with notes of rose and tar.',
  },
  {
    id: 'wine-tempranillo',
    domain: 'wine',
    range: 'Grapes',
    term: 'Tempranillo',
    meaning:
      'The signature red grape of Spain. It pairs well with oak aging, which often adds leather and vanilla notes.',
  },
  {
    id: 'wine-malbec',
    domain: 'wine',
    range: 'Grapes',
    term: 'Malbec',
    meaning: 'A red grape widely grown in Argentina, with deep color and ripe dark fruit flavor.',
  },
  {
    id: 'wine-chardonnay',
    domain: 'wine',
    range: 'Grapes',
    term: 'Chardonnay',
    meaning:
      'One of the most widely grown white grapes. Depending on where it grows and how it is made, it ranges from crisp to rich and buttery.',
  },
  {
    id: 'wine-sauvignon-blanc',
    domain: 'wine',
    range: 'Grapes',
    term: 'Sauvignon Blanc',
    meaning: 'A white grape with bright acidity and clear grass and grapefruit notes.',
  },
  {
    id: 'wine-riesling',
    domain: 'wine',
    range: 'Grapes',
    term: 'Riesling',
    meaning:
      'The signature white grape of Germany. Its high acidity makes everything from dry to very sweet wines, and with age it can develop a distinctive petrol note.',
  },
  // Wine — Regions: places and labeling
  {
    id: 'wine-terroir',
    domain: 'wine',
    range: 'Regions',
    term: 'Terroir',
    meaning:
      'The sum of what the growing environment, such as soil, climate, and terrain, leaves in a wine.',
  },
  {
    id: 'wine-bordeaux',
    domain: 'wine',
    range: 'Regions',
    term: 'Bordeaux',
    meaning: 'A wine region in southwest France, famous for red wines blended from several grapes.',
  },
  {
    id: 'wine-bourgogne',
    domain: 'wine',
    range: 'Regions',
    term: 'Bourgogne / Burgundy',
    meaning:
      'A wine region in eastern France. Reds are often pure Pinot Noir and whites pure Chardonnay, and vineyards are ranked plot by plot.',
  },
  {
    id: 'wine-champagne',
    domain: 'wine',
    range: 'Regions',
    term: 'Champagne',
    meaning:
      'A region in northeast France. Only sparkling wine made here by the set method may be called Champagne.',
  },
  {
    id: 'wine-rhone',
    domain: 'wine',
    range: 'Regions',
    term: 'Rhône',
    meaning:
      'A region along the Rhône river in southeast France. The north centers on Syrah and the south on Grenache-based blends.',
  },
  {
    id: 'wine-tuscany',
    domain: 'wine',
    range: 'Regions',
    term: 'Toscana / Tuscany',
    meaning: 'A region in central Italy, well known for Chianti made from Sangiovese.',
  },
  {
    id: 'wine-piedmont',
    domain: 'wine',
    range: 'Regions',
    term: 'Piemonte / Piedmont',
    meaning: 'A region in northwest Italy, famous for Barolo and Barbaresco made from Nebbiolo.',
  },
  {
    id: 'wine-rioja',
    domain: 'wine',
    range: 'Regions',
    term: 'Rioja',
    meaning:
      'A region in northern Spain, best known for red wine made from Tempranillo and aged in oak.',
  },
  {
    id: 'wine-mosel',
    domain: 'wine',
    range: 'Regions',
    term: 'Mosel',
    meaning:
      'A region around the Mosel river in western Germany, known for Riesling grown on steep slopes.',
  },
  {
    id: 'wine-napa-valley',
    domain: 'wine',
    range: 'Regions',
    term: 'Napa Valley',
    meaning: 'A region in California, USA, known for rich, ripe Cabernet Sauvignon.',
  },
  {
    id: 'wine-appellation',
    domain: 'wine',
    range: 'Regions',
    term: 'Appellation',
    meaning:
      'A legally defined name that lets the label state where the grapes were grown. In Europe it also sets the grapes and methods allowed there. The French AOC is the best-known example.',
  },
  {
    id: 'wine-old-world',
    domain: 'wine',
    range: 'Regions',
    term: 'Old World',
    meaning:
      'A collective name for long-established European wine regions such as France, Italy, Spain, and Germany. Labels often put the region ahead of the grape.',
  },
  {
    id: 'wine-new-world',
    domain: 'wine',
    range: 'Regions',
    term: 'New World',
    meaning:
      'A collective name for wine regions outside Europe, such as the USA, Australia, Chile, and Argentina. Labels often show the grape in large type.',
  },
  // Wine — Winemaking: how it is made
  {
    id: 'wine-vintage',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Vintage',
    meaning:
      'The year the grapes for a wine were harvested. It goes on the label because the weather that year changes the taste.',
  },
  {
    id: 'wine-blend',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Blending',
    meaning: 'Mixing several grapes or several barrels of wine to balance the flavor.',
  },
  {
    id: 'wine-alcoholic-fermentation',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Alcoholic Fermentation',
    meaning:
      'The process in which yeast eats the sugar in grape juice and makes alcohol and carbon dioxide. It is the step that turns juice into wine.',
  },
  {
    id: 'wine-malolactic-fermentation',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Malolactic Fermentation',
    meaning:
      'A process in which bacteria turn sharp malic acid into softer lactic acid. It usually follows alcoholic fermentation, rounding the acidity and sometimes adding a buttery note.',
  },
  {
    id: 'wine-maceration',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Maceration',
    meaning:
      "Soaking grape juice with the skins to draw out color, tannin, and aroma. Most of a red wine's color comes from this step.",
  },
  {
    id: 'wine-oak-aging',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Oak Aging',
    meaning:
      'Maturing wine in oak barrels. It adds notes such as vanilla and toast and softens the taste.',
  },
  {
    id: 'wine-sur-lie',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Sur Lie',
    meaning:
      'Leaving the wine on the settled yeast sediment after fermentation while it ages. It can add a richer texture and a bready note.',
  },
  {
    id: 'wine-traditional-method',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Méthode Traditionnelle',
    meaning:
      'A way of making sparkling wine by causing a second fermentation inside the bottle to create bubbles. Champagne is made this way.',
  },
  {
    id: 'wine-noble-rot',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Noble Rot',
    meaning:
      'A phenomenon in which a particular mold attaches to ripe grapes and draws out their water. The sugar becomes concentrated, making very sweet dessert wines.',
  },
  {
    id: 'wine-fortified-wine',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Fortified Wine',
    meaning:
      'Wine with a distilled spirit added during production to raise its strength. Port and sherry are typical examples.',
  },
  {
    id: 'wine-natural-wine',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Natural Wine',
    meaning:
      'Wine made with as little human intervention and as few additives as possible in the vineyard and winery. There is still no common legal standard.',
  },
  {
    id: 'wine-sulfites',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Sulfites',
    meaning:
      'A preservative added so wine does not spoil or oxidize. A little also forms during fermentation, and many countries require a label notice above a set amount.',
  },
  // Wine — Tasting: how to describe taste and aroma
  {
    id: 'wine-tannin',
    domain: 'wine',
    range: 'Tasting',
    term: 'Tannin',
    meaning:
      'A compound from grape skins, seeds, and oak barrels that gives a drying, gripping feeling in the mouth.',
  },
  {
    id: 'wine-body',
    domain: 'wine',
    range: 'Tasting',
    term: 'Body',
    meaning:
      'The weight of a wine in the mouth. Light like water is light-bodied; heavy like milk is full-bodied.',
  },
  {
    id: 'wine-acidity',
    domain: 'wine',
    range: 'Tasting',
    term: 'Acidity',
    meaning:
      'How sour a wine tastes. High acidity makes your mouth water and the wine feel lively.',
  },
  {
    id: 'wine-dry',
    domain: 'wine',
    range: 'Tasting',
    term: 'Dry',
    meaning:
      'A state with almost no sugar left, so no sweetness is noticeable. It is used as the opposite of sweet.',
  },
  {
    id: 'wine-finish',
    domain: 'wine',
    range: 'Tasting',
    term: 'Finish',
    meaning:
      'How long the taste and aroma stay in your mouth after you swallow. A longer finish is often seen as a sign of a better wine.',
  },
  {
    id: 'wine-aroma',
    domain: 'wine',
    range: 'Tasting',
    term: 'Aroma',
    meaning:
      'The scent that comes from the grape and from fermentation, such as fruit, flowers, and grass. It is mostly found in young wines.',
  },
  {
    id: 'wine-bouquet',
    domain: 'wine',
    range: 'Tasting',
    term: 'Bouquet',
    meaning:
      'The complex scent that develops as a wine ages, described with notes such as leather, mushroom, and nuts.',
  },
  {
    id: 'wine-balance',
    domain: 'wine',
    range: 'Tasting',
    term: 'Balance',
    meaning:
      'A state in which acidity, tannin, sweetness, and alcohol are in harmony and none of them stands out.',
  },
  {
    id: 'wine-minerality',
    domain: 'wine',
    range: 'Tasting',
    term: 'Minerality',
    meaning:
      'A term for tastes and aromas that recall wet stone or chalk. Opinions still differ on where it comes from.',
  },
  {
    id: 'wine-legs',
    domain: 'wine',
    range: 'Tasting',
    term: 'Legs / Tears',
    meaning:
      'The streaks of wine that run down the inside of the glass after you swirl it. They show more with more alcohol or sugar and have no direct link to quality.',
  },
  {
    id: 'wine-swirling',
    domain: 'wine',
    range: 'Tasting',
    term: 'Swirling',
    meaning: 'Moving the glass in circles so the wine meets air. It helps the aroma rise.',
  },
  {
    id: 'wine-decanting',
    domain: 'wine',
    range: 'Tasting',
    term: 'Decanting',
    meaning:
      'Pouring wine into another vessel to let it meet air, or to filter the sediment out of an old wine.',
  },
  {
    id: 'wine-corked',
    domain: 'wine',
    range: 'Tasting',
    term: 'Corked / Bouchonné',
    meaning:
      'A state in which a tainted cork gives the wine a smell of wet paper or mold. It is one reason wine is tasted before drinking.',
  },
];
