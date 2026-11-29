// The whisky study terms. Ids are never renamed or removed (backend/test/term-ids.txt pins them).
import type { StudyTerm } from './types.js';

export const WHISKY_TERMS: readonly Readonly<StudyTerm>[] = [
  // Whisky — Types: ingredients and blending
  {
    id: 'whisky-single-malt',
    domain: 'whisky',
    range: 'Types',
    term: 'Single Malt',
    meaning: 'Whisky made at a single distillery from malted barley only.',
  },
  {
    id: 'whisky-blended-malt',
    domain: 'whisky',
    range: 'Types',
    term: 'Blended Malt',
    meaning:
      'Whisky made by blending malt whiskies from several distilleries only. It contains no grain whisky, which is made from other grains such as wheat or corn.',
  },
  {
    id: 'whisky-blended',
    domain: 'whisky',
    range: 'Types',
    term: 'Blended Whisky',
    meaning:
      'Whisky made by blending malt whisky and grain whisky. Its even, smooth taste makes it the best seller.',
  },
  {
    id: 'whisky-grain',
    domain: 'whisky',
    range: 'Types',
    term: 'Grain Whisky',
    meaning:
      'Whisky made from grains such as wheat or corn distilled in a continuous still. It tastes lighter than malt whisky.',
  },
  {
    id: 'whisky-single-grain',
    domain: 'whisky',
    range: 'Types',
    term: 'Single Grain',
    meaning: 'Whisky made only from grain whisky from a single distillery.',
  },
  {
    id: 'whisky-bourbon',
    domain: 'whisky',
    range: 'Types',
    term: 'Bourbon',
    meaning:
      'An American whiskey made with more than half corn and aged in new, charred oak barrels. Sweetness and vanilla are clear.',
  },
  {
    id: 'whisky-tennessee',
    domain: 'whisky',
    range: 'Types',
    term: 'Tennessee Whiskey',
    meaning:
      'Whiskey made in Tennessee, USA. Most is passed through maple charcoal before aging to soften the taste.',
  },
  {
    id: 'whisky-rye',
    domain: 'whisky',
    range: 'Types',
    term: 'Rye Whiskey',
    meaning:
      'Whiskey made with a lot of rye. In the USA rye must be more than half the grain, and it tastes of sharp spice.',
  },
  {
    id: 'whisky-single-pot-still',
    domain: 'whisky',
    range: 'Types',
    term: 'Single Pot Still',
    meaning:
      'An Irish whiskey made at one distillery in pot stills from a mix of malted and unmalted barley. It is known for a creamy texture.',
  },
  {
    id: 'whisky-single-cask',
    domain: 'whisky',
    range: 'Types',
    term: 'Single Cask',
    meaning:
      'Whisky bottled straight from one cask without mixing with others. Because it comes from a single cask, few bottles exist and each cask tastes different.',
  },
  {
    id: 'whisky-small-batch',
    domain: 'whisky',
    range: 'Types',
    term: 'Small Batch',
    meaning:
      'A label used to say only a small number of casks were selected and blended. There is no legal standard for how many casks that means.',
  },
  {
    id: 'whisky-bottled-in-bond',
    domain: 'whisky',
    range: 'Types',
    term: 'Bottled-in-Bond',
    meaning:
      'A mark on American whiskey distilled by one distillery in one season, aged at least four years in a government-supervised warehouse, and bottled at 100 proof.',
  },
  // Whisky — Regions: countries and areas
  {
    id: 'whisky-scotch',
    domain: 'whisky',
    range: 'Regions',
    term: 'Scotch Whisky',
    meaning: 'Whisky distilled in Scotland and aged at least three years in oak casks there.',
  },
  {
    id: 'whisky-speyside',
    domain: 'whisky',
    range: 'Regions',
    term: 'Speyside',
    meaning:
      'The area around the Spey river in Scotland. It has the most distilleries, and many of its whiskies are elegant with fruit and floral notes.',
  },
  {
    id: 'whisky-highland',
    domain: 'whisky',
    range: 'Regions',
    term: 'Highlands',
    meaning:
      'A large area in northern Scotland. Being so wide, its whiskies range from light to heavy in character.',
  },
  {
    id: 'whisky-islay',
    domain: 'whisky',
    range: 'Regions',
    term: 'Islay',
    meaning: 'An island off western Scotland, famous for whiskies with strong peat smoke.',
  },
  {
    id: 'whisky-lowland',
    domain: 'whisky',
    range: 'Regions',
    term: 'Lowlands',
    meaning: 'The southern area of Scotland. Many of its whiskies are light and soft.',
  },
  {
    id: 'whisky-campbeltown',
    domain: 'whisky',
    range: 'Regions',
    term: 'Campbeltown',
    meaning:
      'A small harbor town on a peninsula in southwest Scotland. It once had many distilleries but only a few remain, and its whisky is known for a salty taste and an oily texture.',
  },
  {
    id: 'whisky-islands',
    domain: 'whisky',
    range: 'Regions',
    term: 'Islands',
    meaning:
      'A collective name for the Scottish islands other than Islay. Officially part of the Highlands, many of its whiskies have a sea-breeze character, so it is often named separately.',
  },
  {
    id: 'whisky-irish',
    domain: 'whisky',
    range: 'Regions',
    term: 'Irish Whiskey',
    meaning:
      'Whiskey made on the island of Ireland and aged at least three years. Many are triple distilled and smooth.',
  },
  {
    id: 'whisky-kentucky',
    domain: 'whisky',
    range: 'Regions',
    term: 'Kentucky',
    meaning:
      'The state that makes most American bourbon. Bourbon, however, may be made anywhere in the USA.',
  },
  {
    id: 'whisky-japanese',
    domain: 'whisky',
    range: 'Regions',
    term: 'Japanese Whisky',
    meaning:
      'Whisky made in Japan. It began by taking Scotch as a model, and since 2021 the Japanese industry has set a standard that only whisky distilled and aged in Japan may use this name.',
  },
  {
    id: 'whisky-canadian',
    domain: 'whisky',
    range: 'Regions',
    term: 'Canadian Whisky',
    meaning:
      'Whisky aged at least three years in Canada. Many are light and smooth, made by blending spirits from several grains.',
  },
  {
    id: 'whisky-world',
    domain: 'whisky',
    range: 'Regions',
    term: 'World Whisky',
    meaning:
      'A collective name for whisky made outside the traditional regions of Scotland, Ireland, the USA, Canada, and Japan. Examples include Taiwanese, Indian, and Korean whisky.',
  },
  // Whisky — Distilling and aging: how it is made
  {
    id: 'whisky-malting',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Malting',
    meaning:
      'The process of soaking barley in water to sprout, then drying it. The starch prepares to turn into sugar. Drying it over burning peat adds a smoky scent.',
  },
  {
    id: 'whisky-mashing',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Mashing',
    meaning:
      'The process of steeping ground malt in hot water to draw out sugar. The sweet liquid obtained is called wort.',
  },
  {
    id: 'whisky-wash',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Wash',
    meaning:
      'The liquid made by fermenting wort with yeast. It resembles beer and is distilled to get the whisky spirit.',
  },
  {
    id: 'whisky-pot-still',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Pot Still',
    meaning:
      'A copper still that boils and distills one fixed batch at a time. It keeps many flavor compounds, so it is used for malt whisky.',
  },
  {
    id: 'whisky-column-still',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Column Still',
    meaning:
      'A column-shaped still that distills continuously as material is fed in. It can make a lot of high-strength, light spirit.',
  },
  {
    id: 'whisky-new-make',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'New Make Spirit',
    meaning:
      'The clear spirit fresh off the still, not yet put into a cask. In Scotland and elsewhere it must be aged for a set period before it may be called whisky.',
  },
  {
    id: 'whisky-angels-share',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: "Angel's Share",
    meaning:
      'Whisky that evaporates out of the cask during aging and is lost. The name means the angels take their share.',
  },
  {
    id: 'whisky-bourbon-cask',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Ex-Bourbon Cask',
    meaning:
      'An oak cask already used once to age bourbon. It is the most common cask for Scotch aging and adds notes of vanilla and honey.',
  },
  {
    id: 'whisky-sherry-cask',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Sherry Cask',
    meaning:
      'An oak cask that held sherry, the fortified wine of Spain. It adds rich flavors of dried fruit, nuts, and spice.',
  },
  {
    id: 'whisky-cask-finish',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Cask Finish',
    meaning:
      "A method of moving whisky aged in one cask into a different type of cask for a short extra maturation, adding the last cask's character.",
  },
  {
    id: 'whisky-age-statement',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Age Statement',
    meaning:
      'The number on the label, such as 12 or 18 years. It states the age of the youngest whisky in the bottle.',
  },
  {
    id: 'whisky-chill-filtration',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Chill Filtration',
    meaning:
      'Chilling whisky and filtering it. It keeps the whisky from turning cloudy when ice or water is added, but some argue it also removes some flavor compounds.',
  },
  {
    id: 'whisky-cask-strength',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Cask Strength',
    meaning:
      'Whisky bottled at the strength it came out of the cask, without water added to lower it.',
  },
  // Whisky — Tasting and drinking
  {
    id: 'whisky-nose',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Nose',
    meaning:
      'The scent you get with your nose in the glass. Also the name of the field for aroma in tasting notes.',
  },
  {
    id: 'whisky-palate',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Palate',
    meaning:
      'The taste you get when you hold it in your mouth. Also the name of the field for taste in tasting notes.',
  },
  {
    id: 'whisky-finish',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Finish',
    meaning:
      'The taste and aroma that remain in the mouth and throat after swallowing, and how long they last.',
  },
  {
    id: 'whisky-peaty',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Peaty',
    meaning: 'A term for earthy, smoky, medicinal notes that come from the smoke of burning peat.',
  },
  {
    id: 'whisky-smoky',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Smoky',
    meaning:
      'A scent that recalls a campfire or smoked food. It can come from charred casks as well as peat.',
  },
  {
    id: 'whisky-sherried',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Sherried',
    meaning:
      'A term for the sweet, rich flavors of raisin, fig, and chocolate that come from sherry casks.',
  },
  {
    id: 'whisky-mouthfeel',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Mouthfeel',
    meaning: 'The texture felt in the mouth, described as light, oily, or creamy.',
  },
  {
    id: 'whisky-neat',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Neat',
    meaning: 'Drinking whisky as it is, at room temperature, with no ice or water.',
  },
  {
    id: 'whisky-on-the-rocks',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'On the Rocks',
    meaning:
      'Drinking whisky poured over ice so it is cold. The aroma weakens a little as it chills.',
  },
  {
    id: 'whisky-highball',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Highball',
    meaning: 'A long drink of whisky with soda water and ice.',
  },
  {
    id: 'whisky-adding-water',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Adding Water',
    meaning:
      'Dropping a few drops of water into whisky. The strength falls a little, and hidden aromas can rise.',
  },
  {
    id: 'whisky-abv',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'ABV',
    meaning: 'The volume share of alcohol in a drink, written on the label as, for example, 40%.',
  },
  {
    id: 'whisky-proof',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Proof',
    meaning:
      'The strength measure used in the USA. It is twice the alcohol percentage, so 100 proof is 50%.',
  },
];
