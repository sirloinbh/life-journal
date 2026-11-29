# #265 Add 100 more wine study terms

- Issue: [#265](https://github.com/sirloinbh/life-journal/issues/265)
- Branch: `feat/265-wine-terms`

## Purpose

Part of "100 more terms for each of the six domains" (epic #260). Wine goes from 50 to 150 terms.

## Changes

- `backend/src/terms-data/wine.ts`: 100 new terms, 25 at the end of each existing range, so each range stays one block and the order of the existing terms does not change.
  - Grapes (25): Zinfandel, Gamay, Cabernet Franc, Petit Verdot, Carménère, Pinotage, Tannat, Barbera, Montepulciano, Nero d'Avola, Mourvèdre, Touriga Nacional, Aglianico, Chenin Blanc, Sémillon, Viognier, Gewürztraminer, Pinot Gris, Muscat, Albariño, Grüner Veltliner, Verdejo, Vermentino, Trebbiano, Glera.
  - Regions (25): Loire Valley, Alsace, Chablis, Beaujolais, Médoc, Saint-Émilion, Languedoc-Roussillon, Provence, Chianti, Barolo, Veneto, Sicily, Priorat, Ribera del Duero, Rías Baixas, Douro, Mendoza, Barossa Valley, Marlborough, Willamette Valley, Stellenbosch, Sonoma, Tokaj, Wachau, Rheingau.
  - Winemaking (25): Crush, Destemming, Cold Soak, Punching Down, Pumping Over, Pressing, Free-Run Juice, Must, Chaptalization, Racking, Fining, Bâtonnage, Carbonic Maceration, Skin Contact, Barrel Toasting, Amphora, Ice Wine, Late Harvest, Appassimento, Solera, Orange Wine, Dosage, Riddling, Charmat Method, Pét-Nat.
  - Tasting (25): Nose, Palate, Mouthfeel, Structure, Complexity, Astringency, Residual Sugar, Off-Dry, Crisp, Lean, Jammy, Flinty, Oaky, Buttery, Earthy, Petrol, Brettanomyces, Volatile Acidity, Oxidation, Reduction, Tartrate Crystals, Sediment, Blind Tasting, Vertical Tasting, Sommelier.
  - Ids are `wine-<slug>`. `original` is set only where the original-language name differs from the term.
- `backend/test/term-ids.txt`: the 100 new ids, after the existing wine ids.
- `backend/test/terms.test.ts`: the wine count is 150. The existing tests already check unique ids, one name once per domain, and one block per range.
- No API, screen, or migration change; the screen lists terms from the data and its range grouping needs no change.

## Source

The meanings are sentences written for this app from widely known wine knowledge. They are not copied from a glossary or book. If one is wrong, fix it in the data file.

## Verification

- `npm run check` and `npm run knip` pass.
