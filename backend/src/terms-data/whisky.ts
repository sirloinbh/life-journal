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
  {
    id: 'whisky-corn-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Corn Whiskey',
    meaning:
      'A US whiskey made from at least 80% corn. It is often bottled young, or aged in used barrels so the corn flavour stays clear.',
  },
  {
    id: 'whisky-wheated-bourbon',
    domain: 'whisky',
    range: 'Types',
    term: 'Wheated Bourbon',
    meaning:
      'A bourbon in which wheat replaces rye as the second grain after corn. It tends to taste softer and sweeter.',
  },
  {
    id: 'whisky-straight-bourbon',
    domain: 'whisky',
    range: 'Types',
    term: 'Straight Bourbon',
    meaning:
      'A bourbon aged at least two years in new charred oak barrels, with no colour or flavour added.',
  },
  {
    id: 'whisky-straight-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Straight Whiskey',
    meaning:
      'A US whiskey aged at least two years in new charred oak with nothing added. Straight bourbon and straight rye are examples.',
  },
  {
    id: 'whisky-blended-grain-whisky',
    domain: 'whisky',
    range: 'Types',
    term: 'Blended Grain Whisky',
    meaning: 'A blend of grain whiskies from more than one distillery, with no malt whisky in it.',
  },
  {
    id: 'whisky-light-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Light Whiskey',
    meaning:
      'A US category distilled at a high strength so that it has little flavour of its own, and usually aged in used or uncharred barrels.',
  },
  {
    id: 'whisky-moonshine',
    domain: 'whisky',
    range: 'Types',
    term: 'Moonshine',
    meaning:
      'Home-made or illegally distilled spirit, typically from corn and not aged. Today the word is also used on legal bottles of clear, unaged corn spirit.',
  },
  {
    id: 'whisky-whisky-liqueur',
    domain: 'whisky',
    range: 'Types',
    term: 'Whisky Liqueur',
    meaning:
      'A sweetened liqueur with whisky as its base, often flavoured with honey, herbs or spices. It is lower in alcohol than whisky.',
  },
  {
    id: 'whisky-flavored-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Flavored Whiskey',
    meaning:
      'Whiskey with added flavours such as honey, apple or cinnamon. It is sold as a flavoured product, not as straight whiskey.',
  },
  {
    id: 'whisky-single-barrel',
    domain: 'whisky',
    range: 'Types',
    term: 'Single Barrel',
    meaning:
      'A whiskey bottled from one barrel only, the American term for what Scotland calls single cask. Each barrel tastes a little different.',
  },
  {
    id: 'whisky-independent-bottler',
    domain: 'whisky',
    range: 'Types',
    term: 'Independent Bottler',
    meaning:
      'A company that buys casks or whisky from distilleries and bottles it under its own label. Its releases often show a different side of a distillery.',
  },
  {
    id: 'whisky-distillery-bottling',
    domain: 'whisky',
    range: 'Types',
    term: 'Distillery Bottling',
    meaning:
      'A whisky released under its own name by the distillery that made it, also called an official bottling.',
  },
  {
    id: 'whisky-limited-edition',
    domain: 'whisky',
    range: 'Types',
    term: 'Limited Edition',
    meaning:
      'A release made in a fixed, usually small number of bottles, often from special casks or for an event, and not made again.',
  },
  {
    id: 'whisky-non-age-statement-whisky',
    domain: 'whisky',
    range: 'Types',
    term: 'Non-Age-Statement Whisky',
    meaning:
      'A whisky with no age on the label (NAS). The legal minimum age still applies, and the blender chooses by flavour instead of age.',
  },
  {
    id: 'whisky-vintage-whisky',
    domain: 'whisky',
    range: 'Types',
    term: 'Vintage Whisky',
    meaning:
      'A whisky from a single distilling year, with that year on the label, instead of a blend of several years.',
  },
  {
    id: 'whisky-blended-american-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Blended American Whiskey',
    meaning:
      'A US whiskey that mixes straight whiskey with other whiskeys or neutral spirit, sold at a lower price and lighter in taste.',
  },
  {
    id: 'whisky-wheat-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Wheat Whiskey',
    meaning:
      'A US whiskey whose mash is at least 51% wheat. It is usually soft and gentle, with bready notes.',
  },
  {
    id: 'whisky-rye-malt-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Rye Malt Whiskey',
    meaning: 'A US whiskey made from at least 51% malted rye. It tastes spicy and a little oily.',
  },
  {
    id: 'whisky-malt-whiskey',
    domain: 'whisky',
    range: 'Types',
    term: 'Malt Whiskey',
    meaning:
      'A US whiskey whose mash is at least 51% malted barley. It is different from the Scotch term, which needs 100% malted barley.',
  },
  {
    id: 'whisky-vatted-malt',
    domain: 'whisky',
    range: 'Types',
    term: 'Vatted Malt',
    meaning:
      'An older name for a blended malt: single malts from several distilleries mixed together.',
  },
  {
    id: 'whisky-craft-whisky',
    domain: 'whisky',
    range: 'Types',
    term: 'Craft Whisky',
    meaning:
      'A loose label for whisky from a small, independent distillery. Most countries have no legal meaning for it.',
  },
  {
    id: 'whisky-private-cask',
    domain: 'whisky',
    range: 'Types',
    term: 'Private Cask',
    meaning:
      'A cask chosen and bought by a customer or shop from a distillery and bottled just for them.',
  },
  {
    id: 'whisky-peated-malt',
    domain: 'whisky',
    range: 'Types',
    term: 'Peated Malt',
    meaning:
      'Malted barley dried over a peat fire, which gives it a smoky flavour. The smoke level is measured in phenol parts per million.',
  },
  {
    id: 'whisky-pure-malt',
    domain: 'whisky',
    range: 'Types',
    term: 'Pure Malt',
    meaning:
      'A label, used a lot in Japan, for whisky made only from malted barley. It may combine malts from several distilleries.',
  },
  {
    id: 'whisky-barrel-proof',
    domain: 'whisky',
    range: 'Types',
    term: 'Barrel Proof',
    meaning:
      'The American term for whiskey bottled at the strength it came out of the barrel, with no water added, like cask strength.',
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
  {
    id: 'whisky-orkney',
    domain: 'whisky',
    range: 'Regions',
    term: 'Orkney',
    meaning:
      'A group of islands off the north coast of Scotland whose whiskies, such as Highland Park, balance honey, heather and light smoke.',
  },
  {
    id: 'whisky-isle-of-skye',
    domain: 'whisky',
    range: 'Regions',
    term: 'Isle of Skye',
    meaning:
      'The largest island of the Inner Hebrides. Its best-known whisky, Talisker, is peppery and maritime.',
  },
  {
    id: 'whisky-isle-of-jura',
    domain: 'whisky',
    range: 'Regions',
    term: 'Isle of Jura',
    meaning:
      'A quiet island next to Islay, with one distillery that makes a light, nutty and slightly smoky whisky.',
  },
  {
    id: 'whisky-isle-of-mull',
    domain: 'whisky',
    range: 'Regions',
    term: 'Isle of Mull',
    meaning:
      'A Hebridean island with one distillery in its main town, Tobermory, which makes both unpeated and peated whisky.',
  },
  {
    id: 'whisky-isle-of-arran',
    domain: 'whisky',
    range: 'Regions',
    term: 'Isle of Arran',
    meaning:
      'An island in the west of Scotland with a distillery founded in the 1990s, making fruity, fresh single malts.',
  },
  {
    id: 'whisky-dufftown',
    domain: 'whisky',
    range: 'Regions',
    term: 'Dufftown',
    meaning:
      'A town in Speyside with so many distilleries that it calls itself the whisky capital of the world.',
  },
  {
    id: 'whisky-perthshire',
    domain: 'whisky',
    range: 'Regions',
    term: 'Perthshire',
    meaning:
      'A central Highland area with several distilleries, such as Blair Athol and Aberfeldy, making smooth, fruity whiskies.',
  },
  {
    id: 'whisky-northern-highlands',
    domain: 'whisky',
    range: 'Regions',
    term: 'Northern Highlands',
    meaning:
      'The coastal north of the Scottish mainland, where distilleries such as Clynelish and Dalmore make rich, waxy whiskies.',
  },
  {
    id: 'whisky-hokkaido',
    domain: 'whisky',
    range: 'Regions',
    term: 'Hokkaido',
    original: '北海道',
    meaning:
      'The northernmost main island of Japan. The cool, damp climate suits Yoichi, a distillery known for a firm, slightly smoky style.',
  },
  {
    id: 'whisky-taiwan',
    domain: 'whisky',
    range: 'Regions',
    term: 'Taiwan',
    meaning:
      'A warm island whose whisky, made by Kavalan and others, matures fast in the heat and has won many international prizes.',
  },
  {
    id: 'whisky-india',
    domain: 'whisky',
    range: 'Regions',
    term: 'India',
    meaning:
      'A large whisky-drinking country. Its single malts, such as Amrut and Paul John, mature quickly in the hot climate.',
  },
  {
    id: 'whisky-australia',
    domain: 'whisky',
    range: 'Regions',
    term: 'Australia',
    meaning:
      'A growing whisky country with small distilleries across the south, using local barley and often old wine or port casks.',
  },
  {
    id: 'whisky-tasmania',
    domain: 'whisky',
    range: 'Regions',
    term: 'Tasmania',
    meaning:
      'An Australian island with a cool, clean climate and a pioneering group of small distilleries that make highly rated single malts.',
  },
  {
    id: 'whisky-wales',
    domain: 'whisky',
    range: 'Regions',
    term: 'Wales',
    meaning:
      'A country with a small whisky industry. Its best-known single malt is Penderyn, made with a special pot still and column system.',
  },
  {
    id: 'whisky-england',
    domain: 'whisky',
    range: 'Regions',
    term: 'England',
    meaning:
      "A country with a young whisky scene of small distilleries, such as the Lakes, Cotswolds and St George's in Norfolk.",
  },
  {
    id: 'whisky-sweden',
    domain: 'whisky',
    range: 'Regions',
    term: 'Sweden',
    meaning:
      'A country whose whisky, such as Mackmyra, matures in small casks in cold climate, sometimes using local juniper smoke.',
  },
  {
    id: 'whisky-france',
    domain: 'whisky',
    range: 'Regions',
    term: 'France',
    meaning:
      'A country that makes whisky in places such as Brittany and Alsace. Many producers use French oak and wine or cider casks.',
  },
  {
    id: 'whisky-germany',
    domain: 'whisky',
    range: 'Regions',
    term: 'Germany',
    meaning:
      'A country whose small distilleries make malt and grain whisky, often in the south, such as Slyrs in Bavaria.',
  },
  {
    id: 'whisky-bardstown',
    domain: 'whisky',
    range: 'Regions',
    term: 'Bardstown',
    meaning:
      'A Kentucky town called the bourbon capital of the world, home to several large and small distilleries.',
  },
  {
    id: 'whisky-lynchburg',
    domain: 'whisky',
    range: 'Regions',
    term: 'Lynchburg',
    meaning: "A small town in Tennessee where Jack Daniel's is made.",
  },
  {
    id: 'whisky-indiana',
    domain: 'whisky',
    range: 'Regions',
    term: 'Indiana',
    meaning:
      'A US state with a large distillery in Lawrenceburg whose rye and bourbon are sold under many other brand names.',
  },
  {
    id: 'whisky-texas',
    domain: 'whisky',
    range: 'Regions',
    term: 'Texas',
    meaning:
      'A hot US state with craft distilleries such as Balcones. The heat makes whiskey age fast.',
  },
  {
    id: 'whisky-northern-ireland',
    domain: 'whisky',
    range: 'Regions',
    term: 'Northern Ireland',
    meaning:
      'A part of the United Kingdom that is home to Bushmills, the oldest licensed distillery in Ireland.',
  },
  {
    id: 'whisky-dublin',
    domain: 'whisky',
    range: 'Regions',
    term: 'Dublin',
    meaning:
      "Ireland's capital and historic centre of Irish whiskey, with a number of distilleries opened again since the 2010s.",
  },
  {
    id: 'whisky-cork',
    domain: 'whisky',
    range: 'Regions',
    term: 'Cork',
    meaning:
      'A county in southern Ireland whose Midleton distillery makes Jameson, Redbreast and many other Irish whiskeys.',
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
  {
    id: 'whisky-mash-bill',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Mash Bill',
    meaning:
      'The recipe of grains used in a whiskey, given as percentages, such as corn, rye and malted barley in bourbon.',
  },
  {
    id: 'whisky-sour-mash',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Sour Mash',
    meaning:
      'A method in which part of a past batch of spent mash is added to the next one, to keep the style steady and fight bacteria.',
  },
  {
    id: 'whisky-lincoln-county-process',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Lincoln County Process',
    meaning:
      'A step used for Tennessee whiskey in which the new spirit is filtered through maple charcoal before it goes into the barrel.',
  },
  {
    id: 'whisky-washback',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Washback',
    meaning:
      'The large vessel, often wood or steel, in which the mash is fermented by yeast into wash.',
  },
  {
    id: 'whisky-lyne-arm',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Lyne Arm',
    meaning:
      'The pipe that leads vapour from the top of a pot still to the condenser. Its angle changes how light or heavy the spirit is.',
  },
  {
    id: 'whisky-spirit-safe',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Spirit Safe',
    meaning:
      'A locked glass box in which the stillman checks and diverts the spirit as it runs from the still, under the eye of the tax authority.',
  },
  {
    id: 'whisky-cut-points',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Cut Points',
    meaning:
      'The moments when the distiller divides the run into heads, hearts and tails. Only the hearts are kept for maturing.',
  },
  {
    id: 'whisky-double-distillation',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Double Distillation',
    meaning:
      'Distilling the spirit twice, in a wash still and then a spirit still. It is standard in Scotland.',
  },
  {
    id: 'whisky-triple-distillation',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Triple Distillation',
    meaning:
      'Distilling the spirit three times for a lighter, smoother result. It is typical of Irish whiskey and of some Scottish distilleries.',
  },
  {
    id: 'whisky-coffey-still',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Coffey Still',
    meaning:
      'A column still patented by Aeneas Coffey in 1830. It runs continuously and is used for grain whisky.',
  },
  {
    id: 'whisky-low-wines',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Low Wines',
    meaning:
      'The weak spirit produced by the first distillation in a pot still, which then goes into the second still.',
  },
  {
    id: 'whisky-wash-still',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Wash Still',
    meaning: 'The first still in a pot-still distillery, which distils the wash into low wines.',
  },
  {
    id: 'whisky-spirit-still',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Spirit Still',
    meaning:
      'The second still in a pot-still distillery, which turns the low wines into the final new make.',
  },
  {
    id: 'whisky-white-dog',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'White Dog',
    meaning:
      'Unaged new spirit, especially American whiskey straight from the still before it goes into a barrel.',
  },
  {
    id: 'whisky-barrel-char',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Barrel Char',
    meaning:
      'The layer of burnt wood inside a barrel. It is graded by how long it is burned, and it adds colour and sweetness and filters the spirit.',
  },
  {
    id: 'whisky-hogshead',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Hogshead',
    meaning:
      'A cask of about 250 litres, often made from rebuilt bourbon barrels. It is very common for Scotch.',
  },
  {
    id: 'whisky-american-white-oak',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'American White Oak',
    meaning: 'The standard wood for bourbon barrels. It gives vanilla, coconut and caramel notes.',
  },
  {
    id: 'whisky-european-oak',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'European Oak',
    meaning:
      'Oak from Spain or France, often used for sherry casks. It gives dried fruit, spice and darker colour.',
  },
  {
    id: 'whisky-virgin-oak',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Virgin Oak',
    meaning:
      'Oak that has never held any other drink. It gives a very strong wood flavour and is required for bourbon.',
  },
  {
    id: 'whisky-dunnage-warehouse',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Dunnage Warehouse',
    meaning:
      'A traditional low warehouse with an earth floor, where casks are stacked up to three high. It is cool and damp.',
  },
  {
    id: 'whisky-rackhouse',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Rackhouse',
    meaning:
      'A tall warehouse where barrels lie on racks, common for bourbon. The upper floors are hotter, so the whiskey there ages faster.',
  },
  {
    id: 'whisky-marrying',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Marrying',
    meaning:
      'Letting the whiskies in a blend rest together in a cask or vat so that they combine before bottling.',
  },
  {
    id: 'whisky-refill-cask',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Refill Cask',
    meaning:
      'A cask that has already been used to mature whisky. It gives less flavour than a fresh one and lets the spirit show more.',
  },
  {
    id: 'whisky-kilning',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Kilning',
    meaning:
      'Drying the sprouted barley with hot air, and sometimes peat smoke, to stop the germination. It is the step where smoky flavour is added.',
  },
  {
    id: 'whisky-steeping',
    domain: 'whisky',
    range: 'Distilling and aging',
    term: 'Steeping',
    meaning:
      'Soaking the barley in water for a day or two at the start of malting so that it wakes up and starts to germinate.',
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
  {
    id: 'whisky-dram',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Dram',
    meaning: 'A small measure of whisky, and a friendly word for a glass of it.',
  },
  {
    id: 'whisky-glencairn-glass',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Glencairn Glass',
    meaning:
      'A tulip-shaped glass with a wide bowl and a narrow mouth that gathers the aromas. It is the usual glass for tasting whisky.',
  },
  {
    id: 'whisky-whisky-stones',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Whisky Stones',
    meaning:
      'Small stone or steel cubes that are chilled and used to cool a drink without watering it down.',
  },
  {
    id: 'whisky-old-fashioned',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Old Fashioned',
    meaning:
      'A classic cocktail of whiskey, sugar, bitters and a twist of citrus peel, usually made with bourbon or rye.',
  },
  {
    id: 'whisky-manhattan',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Manhattan',
    meaning:
      'A cocktail of rye or bourbon, sweet vermouth and bitters, served in a stemmed glass with a cherry.',
  },
  {
    id: 'whisky-whisky-sour',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Whisky Sour',
    meaning:
      'A cocktail of whiskey, lemon juice and sugar, sometimes with egg white for a silky foam.',
  },
  {
    id: 'whisky-mint-julep',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Mint Julep',
    meaning:
      'A bourbon cocktail with sugar, mint and crushed ice, served in a metal cup and linked to the Kentucky Derby.',
  },
  {
    id: 'whisky-hot-toddy',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Hot Toddy',
    meaning: 'A warm drink of whisky, hot water, honey and lemon, often taken against a cold.',
  },
  {
    id: 'whisky-irish-coffee',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Irish Coffee',
    meaning: 'A hot drink of Irish whiskey, sugar and coffee, topped with lightly whipped cream.',
  },
  {
    id: 'whisky-chaser',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Chaser',
    meaning: 'A drink, such as water or beer, taken after a shot of whisky to clear the taste.',
  },
  {
    id: 'whisky-flight',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Flight',
    meaning:
      'A set of small pours of different whiskies, served together so they can be compared in order.',
  },
  {
    id: 'whisky-tasting-notes',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Tasting Notes',
    meaning: 'Written impressions of a whisky, usually split into nose, palate and finish.',
  },
  {
    id: 'whisky-color',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Color',
    meaning:
      'The shade of a whisky, from pale straw to deep amber. It hints at the cask used, but caramel colouring can change it.',
  },
  {
    id: 'whisky-legs',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Legs',
    meaning:
      'The streaks that run down the glass after swirling. Slow, thick legs suggest a richer, oilier spirit.',
  },
  {
    id: 'whisky-oily',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Oily',
    meaning:
      'A thick, coating feel on the tongue, found in rich whiskies, especially those that were not chill-filtered.',
  },
  {
    id: 'whisky-spicy',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Spicy',
    meaning: 'Showing notes of pepper, cinnamon, ginger or clove, often from rye grain or oak.',
  },
  {
    id: 'whisky-fruity',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Fruity',
    meaning: 'Showing notes of fruit such as apple, pear, citrus, dried fruit or berries.',
  },
  {
    id: 'whisky-floral',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Floral',
    meaning:
      'Showing light notes of flowers, heather or fresh grass, common in Lowland and some Speyside whiskies.',
  },
  {
    id: 'whisky-honeyed',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Honeyed',
    meaning: 'Showing a sweet, golden note of honey or heather honey.',
  },
  {
    id: 'whisky-maritime',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Maritime',
    meaning:
      'Showing notes of sea air, salt, seaweed or brine, common in whiskies from coastal distilleries.',
  },
  {
    id: 'whisky-medicinal',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Medicinal',
    meaning:
      'Showing notes of iodine, antiseptic or plaster, typical of heavily peated Islay whisky.',
  },
  {
    id: 'whisky-phenolic',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Phenolic',
    meaning:
      'Showing the smoky, tarry, medicinal taste that comes from phenol compounds in peat smoke.',
  },
  {
    id: 'whisky-rancio',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Rancio',
    meaning:
      'A rich, nutty, savoury note of old walnuts and leather found in very old whisky or spirit aged in sherry casks.',
  },
  {
    id: 'whisky-heat',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Heat',
    meaning:
      'The warm, burning feeling of alcohol in the mouth and throat. Strong or young whiskies show more of it.',
  },
  {
    id: 'whisky-uisge-beatha',
    domain: 'whisky',
    range: 'Tasting and drinking',
    term: 'Uisge Beatha',
    meaning: 'The Scottish Gaelic words for water of life, from which the word whisky comes.',
  },
];
