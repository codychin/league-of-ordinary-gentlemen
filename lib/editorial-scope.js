// Editorial scope is intentionally allowlisted.
// Anything not explicitly global is treated as league-local by default.
// This prevents a league-specific story from leaking into another edition.

export const GLOBAL_ARTICLE_SLUGS=new Set([
  'marnie-sea-lion',
  'newsroom-ai-apology',
  'hollis-chargers-thought-of-everything',
  'maude-baker-comparative-merits-of-abstention', // Approved staging headline; not production publication.
  // Body-reviewed shared editorial; no league-specific owners or matchups.
  'marnie-nine-new-york',
  'maude-jordan-love-alibis',
  'conrad-york-wrong-160',
  'hollis-one-second',
  'hollis-body-keeps-score',
  'hollis-uprights-reality',
  'maude-saturation-bombing-daniel-jones',
  'marnie-detroit-school',
  'conrad-allow-me-to-reintroduce-myself',
  'marnie-delicate-etiquette-sporting-pat',
  'conrad-jalen-hurts-too-sick-to-sleep',
  'hollis-west-virginia-medical-assistance',
  'hollis-rams-kicker-weight',
  'sabine-and-you-are',
  'maude-nfc-east-declines-winner',
  'marnie-marvin-harrison-somewhere-else',
  'marnie-hecklinski-use-your-words',
  'dashiell-jaguars-london-future',
  'hollis-mike-ditka-juice-box-guy',
  'marnie-time-traveling-goblin-paradox',
  'marnie-joe-mixon-nostalgia-era',
  'hollis-bryce-young-good-time',
  'conrad-tomlin-minecraft-cvs',
  'marnie-corgi-he-wanted-them-to-know',
  'marnie-tee-higgins-ankles',
  'conrad-deshaun-watson-cleveland-hope',
  'hollis-jameis-winston-turing-test',
  'sabine-sunday-maracana',
  'dashiell-man-city-infrastructure',
  'dashiell-favorite-team-asset-class',
  'sabine-michigan-money-privilege-impatience',
  'hollis-arch-manning-compression',
  'conrad-caleb-williams-survived',
  'marnie-manifest-destiny-wembley',
  'marnie-jumbotron-juilliard',
  'marnie-colorado-content-football',
  'marnie-tilly-cantonese',
  'marnie-cruise-swift-football',
  'sabine-chest-statement',
]);

export function articleScope(slug){
  return GLOBAL_ARTICLE_SLUGS.has(slug)?'global':'local';
}

export function isGlobalArticle(slug){
  return articleScope(slug)==='global';
}

// Existing edition-only editorial exceptions, shared by routing and discovery.
const editionSharedArticles={
  doge:new Set(['conrad-white-coaches-lose-individually']),
};
export function isSharedArticleForEdition(slug,editionSlug){
  return isGlobalArticle(slug)||Boolean(editionSharedArticles[editionSlug]?.has(slug));
}
