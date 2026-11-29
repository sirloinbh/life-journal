# #266 Add 100 more whisky study terms

- Issue: [#266](https://github.com/sirloinbh/life-journal/issues/266)
- Branch: `feat/266-whisky-terms`

## Purpose

Part of "100 more terms for each of the six domains" (epic #260). Whisky goes from 50 to 150 terms.

## Changes

- `backend/src/terms-data/whisky.ts`: 100 new terms, 25 at the end of each existing range, so each range stays one block and the order of the existing terms does not change.
  - Types (25): Corn Whiskey, Wheated Bourbon, Straight Bourbon, Straight Whiskey, Blended Grain Whisky, Light Whiskey, Moonshine, Whisky Liqueur, Flavored Whiskey, Single Barrel, Independent Bottler, Distillery Bottling, Limited Edition, Non-Age-Statement Whisky, Vintage Whisky, Blended American Whiskey, Wheat Whiskey, Rye Malt Whiskey, Malt Whiskey, Vatted Malt, Craft Whisky, Private Cask, Peated Malt, Pure Malt, Barrel Proof.
  - Regions (25): Orkney, Isle of Skye, Isle of Jura, Isle of Mull, Isle of Arran, Dufftown, Perthshire, Northern Highlands, Hokkaido, Taiwan, India, Australia, Tasmania, Wales, England, Sweden, France, Germany, Bardstown, Lynchburg, Indiana, Texas, Northern Ireland, Dublin, Cork.
  - Distilling and aging (25): Mash Bill, Sour Mash, Lincoln County Process, Washback, Lyne Arm, Spirit Safe, Cut Points, Double Distillation, Triple Distillation, Coffey Still, Low Wines, Wash Still, Spirit Still, White Dog, Barrel Char, Hogshead, American White Oak, European Oak, Virgin Oak, Dunnage Warehouse, Rackhouse, Marrying, Refill Cask, Kilning, Steeping.
  - Tasting and drinking (25): Dram, Glencairn Glass, Whisky Stones, Old Fashioned, Manhattan, Whisky Sour, Mint Julep, Hot Toddy, Irish Coffee, Chaser, Flight, Tasting Notes, Color, Legs, Oily, Spicy, Fruity, Floral, Honeyed, Maritime, Medicinal, Phenolic, Rancio, Heat, Uisge Beatha.
  - Ids are `whisky-<slug>`. `original` is set only for Hokkaido (北海道).
- `backend/test/term-ids.txt`: the 100 new ids, after the existing whisky ids.
- `backend/test/terms.test.ts`: the whisky count is 150. The existing tests already check unique ids, one name once per domain, and one block per range.
- No API, screen, or migration change.

## Source

The meanings are sentences written for this app from widely known whisky knowledge. They are not copied from a glossary or book. If one is wrong, fix it in the data file.

## Verification

- `npm run check` and `npm run knip` pass.
