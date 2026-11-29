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
  {
    id: 'wine-zinfandel',
    domain: 'wine',
    range: 'Grapes',
    term: 'Zinfandel',
    meaning:
      "A red grape grown widely in California that makes ripe, jammy, high-alcohol wines with spicy notes. It is the same variety as Italy's Primitivo.",
  },
  {
    id: 'wine-gamay',
    domain: 'wine',
    range: 'Grapes',
    term: 'Gamay',
    meaning:
      'A light red grape with bright cherry fruit and low tannin, best known as the grape of Beaujolais.',
  },
  {
    id: 'wine-cabernet-franc',
    domain: 'wine',
    range: 'Grapes',
    term: 'Cabernet Franc',
    meaning:
      'A red grape that is lighter and more perfumed than Cabernet Sauvignon, with leafy, red-berry notes. It is a key blending partner in Bordeaux and the main red grape of the Loire.',
  },
  {
    id: 'wine-petit-verdot',
    domain: 'wine',
    range: 'Grapes',
    term: 'Petit Verdot',
    meaning:
      'A late-ripening red grape that gives deep colour, tannin and violet aromas, used in small amounts in Bordeaux blends.',
  },
  {
    id: 'wine-carmenere',
    domain: 'wine',
    range: 'Grapes',
    term: 'Carménère',
    meaning:
      'A red grape once common in Bordeaux and now the signature red of Chile, with dark fruit and a green-pepper edge.',
  },
  {
    id: 'wine-pinotage',
    domain: 'wine',
    range: 'Grapes',
    term: 'Pinotage',
    meaning:
      'A South African red grape created by crossing Pinot Noir and Cinsault. Its wines can be smoky and full of dark fruit.',
  },
  {
    id: 'wine-tannat',
    domain: 'wine',
    range: 'Grapes',
    term: 'Tannat',
    meaning:
      'A thick-skinned red grape that makes very tannic, dark wines. It is the national grape of Uruguay and is also grown in south-west France.',
  },
  {
    id: 'wine-barbera',
    domain: 'wine',
    range: 'Grapes',
    term: 'Barbera',
    meaning:
      'An Italian red grape from Piedmont with high acidity, low tannin and sour-cherry fruit.',
  },
  {
    id: 'wine-montepulciano',
    domain: 'wine',
    range: 'Grapes',
    term: 'Montepulciano',
    meaning:
      'A red grape of central Italy, mainly the Abruzzo region, that makes soft, deep-coloured, plummy wines. It is a grape name, not the Tuscan town.',
  },
  {
    id: 'wine-nero-davola',
    domain: 'wine',
    range: 'Grapes',
    term: "Nero d'Avola",
    meaning:
      'The main red grape of Sicily, giving full-bodied wines with dark plum fruit and a warm, spicy finish.',
  },
  {
    id: 'wine-mourvedre',
    domain: 'wine',
    range: 'Grapes',
    term: 'Mourvèdre',
    original: 'Monastrell',
    meaning:
      'A late-ripening red grape that likes heat and makes dense, meaty, tannic wines. Spain calls it Monastrell.',
  },
  {
    id: 'wine-touriga-nacional',
    domain: 'wine',
    range: 'Grapes',
    term: 'Touriga Nacional',
    meaning:
      "Portugal's most prized red grape. It gives small berries, deep colour and floral, dark-fruit wines, in both port and table wine.",
  },
  {
    id: 'wine-aglianico',
    domain: 'wine',
    range: 'Grapes',
    term: 'Aglianico',
    meaning:
      'A red grape of southern Italy that makes powerful, tannic, long-lived wines with dark fruit and smoky notes.',
  },
  {
    id: 'wine-chenin-blanc',
    domain: 'wine',
    range: 'Grapes',
    term: 'Chenin Blanc',
    meaning:
      'A white grape with high acidity that can be dry, sweet or sparkling. It is the main white grape of the Loire Valley and South Africa.',
  },
  {
    id: 'wine-semillon',
    domain: 'wine',
    range: 'Grapes',
    term: 'Sémillon',
    meaning:
      'A white grape that makes waxy, full wines and is easily affected by noble rot. It is the main grape of Sauternes and a blending partner of Sauvignon Blanc.',
  },
  {
    id: 'wine-viognier',
    domain: 'wine',
    range: 'Grapes',
    term: 'Viognier',
    meaning:
      'An aromatic white grape with peach, apricot and floral notes and a rich, soft texture.',
  },
  {
    id: 'wine-gewurztraminer',
    domain: 'wine',
    range: 'Grapes',
    term: 'Gewürztraminer',
    meaning:
      'A pink-skinned white grape with a strong scent of lychee, rose and spice. It is best known from Alsace.',
  },
  {
    id: 'wine-pinot-gris',
    domain: 'wine',
    range: 'Grapes',
    term: 'Pinot Gris',
    original: 'Pinot Grigio',
    meaning:
      'A grey-pink grape that gives a rounder, richer wine in Alsace and a lighter, crisper one in Italy, where it is called Pinot Grigio.',
  },
  {
    id: 'wine-muscat',
    domain: 'wine',
    range: 'Grapes',
    term: 'Muscat',
    meaning:
      'A family of very aromatic grapes that taste of fresh grapes and orange blossom. They make dry, sweet and sparkling wines.',
  },
  {
    id: 'wine-albarino',
    domain: 'wine',
    range: 'Grapes',
    term: 'Albariño',
    original: 'Alvarinho',
    meaning:
      'A white grape from north-west Spain and northern Portugal with high acidity and citrus, peach and saline notes.',
  },
  {
    id: 'wine-gruner-veltliner',
    domain: 'wine',
    range: 'Grapes',
    term: 'Grüner Veltliner',
    meaning:
      "Austria's main white grape. It makes crisp wines with citrus, green-apple and white-pepper notes.",
  },
  {
    id: 'wine-verdejo',
    domain: 'wine',
    range: 'Grapes',
    term: 'Verdejo',
    meaning:
      'A white grape from the Rueda region of Spain that gives fresh, herbal wines with citrus and a slightly bitter finish.',
  },
  {
    id: 'wine-vermentino',
    domain: 'wine',
    range: 'Grapes',
    term: 'Vermentino',
    meaning:
      'A white grape of the Mediterranean coast that makes light, zesty wines with citrus and a salty touch.',
  },
  {
    id: 'wine-trebbiano',
    domain: 'wine',
    range: 'Grapes',
    term: 'Trebbiano',
    meaning:
      'A very widely planted Italian white grape that tends to make neutral, high-acid wines. It is used for many everyday whites and for balsamic vinegar.',
  },
  {
    id: 'wine-glera',
    domain: 'wine',
    range: 'Grapes',
    term: 'Glera',
    meaning:
      'The white grape used to make Prosecco. It gives light, fruity sparkling wine with pear and apple notes.',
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
  {
    id: 'wine-loire-valley',
    domain: 'wine',
    range: 'Regions',
    term: 'Loire Valley',
    original: 'Vallée de la Loire',
    meaning:
      'A long French river region making many styles, from crisp Sauvignon Blanc at Sancerre to Chenin Blanc and Cabernet Franc.',
  },
  {
    id: 'wine-alsace',
    domain: 'wine',
    range: 'Regions',
    term: 'Alsace',
    meaning:
      'A French region on the German border known for aromatic white wines, labelled by grape variety.',
  },
  {
    id: 'wine-chablis',
    domain: 'wine',
    range: 'Regions',
    term: 'Chablis',
    meaning:
      'The northernmost district of Burgundy, making lean, mineral Chardonnay with little or no oak.',
  },
  {
    id: 'wine-beaujolais',
    domain: 'wine',
    range: 'Regions',
    term: 'Beaujolais',
    meaning:
      'A French region south of Burgundy that makes light, fruity red wines from Gamay, some drunk very young.',
  },
  {
    id: 'wine-medoc',
    domain: 'wine',
    range: 'Regions',
    term: 'Médoc',
    meaning:
      'A Bordeaux area on the left bank of the Gironde river whose gravelly soil suits Cabernet Sauvignon. Many famous châteaux are here.',
  },
  {
    id: 'wine-saint-emilion',
    domain: 'wine',
    range: 'Regions',
    term: 'Saint-Émilion',
    meaning:
      'A Bordeaux area on the right bank where Merlot leads the blends. It has its own classification of châteaux.',
  },
  {
    id: 'wine-languedoc-roussillon',
    domain: 'wine',
    range: 'Regions',
    term: 'Languedoc-Roussillon',
    meaning:
      "A large, warm region in southern France that is the country's biggest wine producer and offers good value.",
  },
  {
    id: 'wine-provence',
    domain: 'wine',
    range: 'Regions',
    term: 'Provence',
    meaning: 'A sunny region of south-east France best known for dry, pale rosé wines.',
  },
  {
    id: 'wine-chianti',
    domain: 'wine',
    range: 'Regions',
    term: 'Chianti',
    meaning:
      'A Tuscan region whose red wines are built on Sangiovese and are fresh, savoury and high in acidity.',
  },
  {
    id: 'wine-barolo',
    domain: 'wine',
    range: 'Regions',
    term: 'Barolo',
    meaning:
      'A village area in Piedmont whose Nebbiolo wines are powerful, tannic and long-lived, often called the king of wines.',
  },
  {
    id: 'wine-veneto',
    domain: 'wine',
    range: 'Regions',
    term: 'Veneto',
    meaning:
      'A north-east Italian region that makes Prosecco, Soave and Valpolicella, including the rich Amarone.',
  },
  {
    id: 'wine-sicily',
    domain: 'wine',
    range: 'Regions',
    term: 'Sicily',
    meaning:
      "A large Italian island with a hot climate that makes full reds from Nero d'Avola and well-known sweet and fortified wines.",
  },
  {
    id: 'wine-priorat',
    domain: 'wine',
    range: 'Regions',
    term: 'Priorat',
    meaning:
      'A mountainous Catalan region of Spain that makes concentrated, mineral reds from old Garnacha and Cariñena vines on slate soil.',
  },
  {
    id: 'wine-ribera-del-duero',
    domain: 'wine',
    range: 'Regions',
    term: 'Ribera del Duero',
    meaning:
      'A high, dry region of Spain whose structured red wines are made mostly from Tempranillo.',
  },
  {
    id: 'wine-rias-baixas',
    domain: 'wine',
    range: 'Regions',
    term: 'Rías Baixas',
    meaning:
      'A cool, rainy region of north-west Spain famous for crisp Albariño that goes well with seafood.',
  },
  {
    id: 'wine-douro',
    domain: 'wine',
    range: 'Regions',
    term: 'Douro',
    meaning:
      'A steep river valley in northern Portugal that is the home of port and also makes strong table wines.',
  },
  {
    id: 'wine-mendoza',
    domain: 'wine',
    range: 'Regions',
    term: 'Mendoza',
    meaning:
      'The main wine region of Argentina. Its high, sunny vineyards at the foot of the Andes are best known for Malbec.',
  },
  {
    id: 'wine-barossa-valley',
    domain: 'wine',
    range: 'Regions',
    term: 'Barossa Valley',
    meaning: 'A warm region of South Australia known for rich, full-bodied Shiraz from old vines.',
  },
  {
    id: 'wine-marlborough',
    domain: 'wine',
    range: 'Regions',
    term: 'Marlborough',
    meaning:
      "A region at the top of New Zealand's South Island that made its name with vivid, grassy Sauvignon Blanc.",
  },
  {
    id: 'wine-willamette-valley',
    domain: 'wine',
    range: 'Regions',
    term: 'Willamette Valley',
    meaning: 'A cool region in Oregon, USA, known for elegant Pinot Noir.',
  },
  {
    id: 'wine-stellenbosch',
    domain: 'wine',
    range: 'Regions',
    term: 'Stellenbosch',
    meaning:
      'The best-known wine region of South Africa, near Cape Town, making Cabernet blends, Pinotage and Chenin Blanc.',
  },
  {
    id: 'wine-sonoma',
    domain: 'wine',
    range: 'Regions',
    term: 'Sonoma',
    meaning:
      'A varied Californian county next to Napa that grows Pinot Noir, Chardonnay and Zinfandel in cooler and warmer zones.',
  },
  {
    id: 'wine-tokaj',
    domain: 'wine',
    range: 'Regions',
    term: 'Tokaj',
    meaning:
      'A Hungarian region famous for Tokaji Aszú, a sweet wine made from grapes shrivelled by noble rot.',
  },
  {
    id: 'wine-wachau',
    domain: 'wine',
    range: 'Regions',
    term: 'Wachau',
    meaning:
      'A steep terraced valley on the Danube in Austria known for dry Grüner Veltliner and Riesling.',
  },
  {
    id: 'wine-rheingau',
    domain: 'wine',
    range: 'Regions',
    term: 'Rheingau',
    meaning:
      'A small German region on the Rhine known for Riesling in styles from dry to very sweet.',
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
  {
    id: 'wine-crush',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Crush',
    meaning:
      'The first step after picking, when the grapes are broken open to release their juice. The word also names the harvest season.',
  },
  {
    id: 'wine-destemming',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Destemming',
    meaning:
      'Removing the grapes from their stems before fermentation, which avoids the bitter, green tannins that stems can add.',
  },
  {
    id: 'wine-cold-soak',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Cold Soak',
    meaning:
      'Keeping crushed red grapes cold for a few days before fermentation starts, to draw out colour and fruit flavour gently.',
  },
  {
    id: 'wine-punching-down',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Punching Down',
    original: 'Pigeage',
    meaning:
      'Pushing the cap of skins that floats on fermenting red wine back down into the liquid, to extract colour and tannin.',
  },
  {
    id: 'wine-pumping-over',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Pumping Over',
    original: 'Remontage',
    meaning:
      'Pumping fermenting red wine from the bottom of the tank over the cap of skins, for the same purpose as punching down but more gently.',
  },
  {
    id: 'wine-pressing',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Pressing',
    meaning:
      'Squeezing the grapes or the fermented skins to separate the wine from the solids. Whites are pressed before fermentation, reds after.',
  },
  {
    id: 'wine-free-run-juice',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Free-Run Juice',
    meaning:
      'The juice that flows out of the grapes under their own weight before any pressing. It is cleaner and finer than press juice.',
  },
  {
    id: 'wine-must',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Must',
    meaning:
      'The freshly pressed grape juice, with skins, seeds and sometimes stems, that is going to ferment into wine.',
  },
  {
    id: 'wine-chaptalization',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Chaptalization',
    original: 'Chaptalisation',
    meaning:
      'Adding sugar to the must before fermentation to raise the alcohol level. It is allowed in cool regions and banned in some warm ones.',
  },
  {
    id: 'wine-racking',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Racking',
    meaning:
      'Moving the wine from one container to another to leave the sediment behind, which clears it.',
  },
  {
    id: 'wine-fining',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Fining',
    meaning:
      'Adding a substance such as clay or egg white that clings to unwanted particles and carries them to the bottom, to clarify the wine or soften its tannin.',
  },
  {
    id: 'wine-batonnage',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Bâtonnage',
    meaning:
      'Stirring the dead yeast cells at the bottom of a barrel to give the wine a creamier texture and more body.',
  },
  {
    id: 'wine-carbonic-maceration',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Carbonic Maceration',
    original: 'Macération carbonique',
    meaning:
      'Fermenting whole, uncrushed grapes in a sealed tank full of carbon dioxide. It gives fruity, low-tannin reds, as in Beaujolais.',
  },
  {
    id: 'wine-skin-contact',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Skin Contact',
    meaning:
      'Leaving the juice with the grape skins for some time. It adds colour, flavour and tannin, and is the way orange wine is made.',
  },
  {
    id: 'wine-barrel-toasting',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Barrel Toasting',
    meaning:
      'Heating the inside of an oak barrel over a fire when it is made. The level of toast adds notes such as vanilla, spice or smoke.',
  },
  {
    id: 'wine-amphora',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Amphora',
    meaning:
      'A clay vessel, used since ancient times, in which some producers ferment or age wine to get a texture without oak flavour.',
  },
  {
    id: 'wine-ice-wine',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Ice Wine',
    original: 'Eiswein',
    meaning:
      'A sweet wine made from grapes that froze on the vine. Pressing them frozen leaves the water behind as ice and keeps a concentrated sweet juice.',
  },
  {
    id: 'wine-late-harvest',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Late Harvest',
    meaning:
      'Leaving grapes on the vine beyond normal ripeness so that sugar concentrates. The wines are usually sweet.',
  },
  {
    id: 'wine-appassimento',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Appassimento',
    meaning:
      'An Italian method of drying harvested grapes on racks for weeks before fermenting them. It gives rich wines such as Amarone.',
  },
  {
    id: 'wine-solera',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Solera',
    meaning:
      'A system of stacked barrels used for sherry in which younger wine is blended into older wine every year, so the result is always a mix of ages.',
  },
  {
    id: 'wine-orange-wine',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Orange Wine',
    meaning:
      'A white wine made like a red, with the skins left in during fermentation. It has an amber colour and a firm, tannic taste.',
  },
  {
    id: 'wine-dosage',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Dosage',
    meaning:
      'The small amount of sugar and wine added to sparkling wine after disgorgement. It sets the sweetness level, such as brut.',
  },
  {
    id: 'wine-riddling',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Riddling',
    original: 'Remuage',
    meaning:
      'Turning and tilting bottles of sparkling wine little by little so the dead yeast slides into the neck, ready to be removed.',
  },
  {
    id: 'wine-charmat-method',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Charmat Method',
    meaning:
      'Making sparkling wine by carrying out the second fermentation in a large sealed tank instead of in each bottle. It is used for Prosecco.',
  },
  {
    id: 'wine-pet-nat',
    domain: 'wine',
    range: 'Winemaking',
    term: 'Pét-Nat',
    original: 'Pétillant naturel',
    meaning:
      'A sparkling wine bottled before its first fermentation has finished, so the bubbles come from the same fermentation. It is often cloudy and lightly fizzy.',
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
  {
    id: 'wine-nose',
    domain: 'wine',
    range: 'Tasting',
    term: 'Nose',
    meaning:
      'The smell of a wine, including all of its aromas. Tasters often judge the nose before they take a sip.',
  },
  {
    id: 'wine-palate',
    domain: 'wine',
    range: 'Tasting',
    term: 'Palate',
    meaning:
      "The taste and feel of a wine in the mouth, as opposed to its smell. It also means a person's ability to judge flavours.",
  },
  {
    id: 'wine-mouthfeel',
    domain: 'wine',
    range: 'Tasting',
    term: 'Mouthfeel',
    meaning:
      'The physical sensation of the wine in the mouth, such as its weight, texture, and the grip of tannin.',
  },
  {
    id: 'wine-structure',
    domain: 'wine',
    range: 'Tasting',
    term: 'Structure',
    meaning:
      'How the acidity, tannin, alcohol and sweetness of a wine fit together and support its flavour. A wine with good structure feels well built.',
  },
  {
    id: 'wine-complexity',
    domain: 'wine',
    range: 'Tasting',
    term: 'Complexity',
    meaning:
      'The number of different aromas and flavours in a wine and how they change in the glass. Complex wines keep giving you something new.',
  },
  {
    id: 'wine-astringency',
    domain: 'wine',
    range: 'Tasting',
    term: 'Astringency',
    meaning: 'A dry, rough, puckering feeling in the mouth, mostly caused by tannin.',
  },
  {
    id: 'wine-residual-sugar',
    domain: 'wine',
    range: 'Tasting',
    term: 'Residual Sugar',
    meaning:
      'The sugar left in a wine after fermentation stops. It decides how sweet the wine tastes.',
  },
  {
    id: 'wine-off-dry',
    domain: 'wine',
    range: 'Tasting',
    term: 'Off-Dry',
    meaning:
      'Slightly sweet: more sugar than a dry wine, but not enough to taste like a dessert wine.',
  },
  {
    id: 'wine-crisp',
    domain: 'wine',
    range: 'Tasting',
    term: 'Crisp',
    meaning: 'Fresh and lively, with clear acidity. It is mostly used for light white wines.',
  },
  {
    id: 'wine-lean',
    domain: 'wine',
    range: 'Tasting',
    term: 'Lean',
    meaning:
      'Light in body, with little fruit and a sharp acid edge. It is not always an insult but suggests the wine lacks richness.',
  },
  {
    id: 'wine-jammy',
    domain: 'wine',
    range: 'Tasting',
    term: 'Jammy',
    meaning:
      'Tasting of very ripe, cooked fruit like jam. It often goes with high alcohol and a sweet impression.',
  },
  {
    id: 'wine-flinty',
    domain: 'wine',
    range: 'Tasting',
    term: 'Flinty',
    meaning:
      'A dry, smoky, stony smell like struck flint, often found in Chablis and some Sauvignon Blanc.',
  },
  {
    id: 'wine-oaky',
    domain: 'wine',
    range: 'Tasting',
    term: 'Oaky',
    meaning:
      'Showing the flavours of oak barrels, such as vanilla, toast, coconut and spice. Too much can hide the fruit.',
  },
  {
    id: 'wine-buttery',
    domain: 'wine',
    range: 'Tasting',
    term: 'Buttery',
    meaning:
      'A creamy, butter-like note, mostly in Chardonnay, that comes from malolactic fermentation.',
  },
  {
    id: 'wine-earthy',
    domain: 'wine',
    range: 'Tasting',
    term: 'Earthy',
    meaning:
      'Smelling of soil, mushrooms, forest floor or damp leaves. Many people like it as a sign of place, in moderation.',
  },
  {
    id: 'wine-petrol',
    domain: 'wine',
    range: 'Tasting',
    term: 'Petrol',
    meaning:
      'A kerosene-like smell that appears as Riesling ages. It is seen as a mark of maturity rather than a fault.',
  },
  {
    id: 'wine-brettanomyces',
    domain: 'wine',
    range: 'Tasting',
    term: 'Brettanomyces',
    original: 'Brett',
    meaning:
      'A wild yeast that can spoil wine with smells of barnyard, sweat or leather. A little is tolerated by some drinkers, but it is generally a fault.',
  },
  {
    id: 'wine-volatile-acidity',
    domain: 'wine',
    range: 'Tasting',
    term: 'Volatile Acidity',
    meaning:
      'The vinegar-like or nail-polish smell caused by acetic acid. A small amount adds complexity, but a lot is a fault.',
  },
  {
    id: 'wine-oxidation',
    domain: 'wine',
    range: 'Tasting',
    term: 'Oxidation',
    meaning:
      'Damage from too much contact with air that turns wine brown and dull, with flat, nutty or bruised-apple flavours.',
  },
  {
    id: 'wine-reduction',
    domain: 'wine',
    range: 'Tasting',
    term: 'Reduction',
    meaning:
      'A lack of oxygen during winemaking that can give smells of struck match, rubber or cooked cabbage. It usually fades after the wine is aerated.',
  },
  {
    id: 'wine-tartrate-crystals',
    domain: 'wine',
    range: 'Tasting',
    term: 'Tartrate Crystals',
    original: 'Tartaric stones',
    meaning:
      'Small, harmless crystals that can form in a wine kept in the cold, seen on the cork or at the bottom of the bottle. They do not change the taste.',
  },
  {
    id: 'wine-sediment',
    domain: 'wine',
    range: 'Tasting',
    term: 'Sediment',
    meaning:
      'The solid particles that settle at the bottom of an older bottle. It is harmless but gritty, so the wine is poured off it.',
  },
  {
    id: 'wine-blind-tasting',
    domain: 'wine',
    range: 'Tasting',
    term: 'Blind Tasting',
    meaning:
      'Tasting wine without knowing what it is, to judge it on its own qualities, without the influence of the label.',
  },
  {
    id: 'wine-vertical-tasting',
    domain: 'wine',
    range: 'Tasting',
    term: 'Vertical Tasting',
    meaning:
      'Tasting several vintages of the same wine from the same producer side by side to see how the years and ageing differ.',
  },
  {
    id: 'wine-sommelier',
    domain: 'wine',
    range: 'Tasting',
    term: 'Sommelier',
    meaning:
      'A trained wine professional, usually in a restaurant, who looks after the wine list, storage and service, and advises guests.',
  },
];
