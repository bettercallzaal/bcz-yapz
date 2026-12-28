// Puts right the names YouTube's automatic captions mishear. Run: node scripts/fix-names.mjs [--check]
// Only names that are certain from the sentence around them. A new episode: add its lines to ONE below, after reading it.
// It never changes what somebody said, only how a name is written, and it keeps every [hh:mm:ss] mark.
import fs from 'node:fs';
const DIR = 'content/transcripts/', check = process.argv.includes('--check');

/** Safe in every episode. A space also matches a line break with a time mark in it. */
const ALL = [
  ["better calls?,?(?: is| us| his)?,? (?:all|zaal|zal|saw),? (?:yaps|yapps|yafs|yapz|yap|y)(?= |\\.|,)", 'BetterCallZaal YapZ'], ['better calls z yap', 'BetterCallZaal YapZ'], ['better call (?:zal|saw)', 'Better Call Zaal'],
  ['far caster', 'Farcaster'], ['forecaster', 'Farcaster'], ['z[uo]+ra', 'Zora'], ['the zow', 'The ZAO'], ['zow', 'ZAO'], ['z(?:au|ho)', 'ZAO'],
  ['(?:wave|way) wars', 'WaveWarZ'], ['wave war', 'WaveWarZ'], ['waveor', 'WaveWarZ'], ['clinker', 'Clanker'], ['clunker', 'Clanker'], ['lanker', 'Clanker'], ['poid', 'POIDH'],
  ['(?:divvy|diva\\.?) fly', 'Diviflyy'], ['zao stock', 'ZAOstock'], ['zabal games', 'ZABAL Gamez'],
];
/** What a word means in one episode only. */
const ONE = {
  '2025-08-22-deepa-grantorb': [['popped in on naji be candy', 'popped in, Ohnahji, Candy'], ['grant orb', 'GrantOrb']],
  '2025-10-14-rich-bartuc': [['rich baruch', 'Rich Bartuc']],
  '2025-11-30-rockopera': [['zal', 'Zaal']],
  '2025-12-11-daya-flix-fun': [['dayah', 'Daya']],
  '2025-12-16-sven-incented': [['program with the zal', 'program with the ZABAL'], ['zal took', 'Zaal took'], ["there's a ball as well", "there's ZABAL as well"], ["aren't z ball related", "aren't ZABAL related"], ['spen', 'Sven']],
  '2026-01-05-yerbearserker': [['for the zal fractal', 'for The ZAO fractal'], ['the ball empire', 'the ZABAL empire'], ['z(?:al|eal)', 'ZABAL']],
  '2026-02-11-diviflyy-empire-builder': [['zeal', 'ZABAL']],
  '2026-02-23-giu-pinetree': [['pine tree', 'Pinetree']],
  '2026-02-23-snax-pizza-dao': [['pizza (?:dow|dao)\\.org', 'pizzadao.org'], ['pizza dow', 'Pizza DAO'], ['(?<=(?:the|a) )dow(?= (?:dream|around))', 'DAO']],
  '2026-03-18-roaring-sensei': [['oh, naji', 'Ohnahji']],
  '2026-03-18-saltorious-among-traitors': [['sal tous', 'Saltorious']],
  '2026-04-26-andy-minton-hangry-animals': [['hang andy', 'Andy']],
  '2026-10-07-danny-p2e-inferno': [['created the zal', 'created the ZABAL'], ['zabal', 'ZABAL'], ['zao', 'ZAO']],
  '2026-10-14-slava-base-rooms': [['zao', 'ZAO']],
  '2026-10-15-alaskan-magpie-shiny-things': [['zao', 'ZAO']],
  '2026-11-21-moses-polyraiders': [['zao(?= would)', 'Zaal'], ['much zao', 'much Zaal']],
  '2026-11-22-gneric-vibez': [['i man africa', 'IMan Afrikah'], ['i man', 'IMan']],
  '2026-11-26-iman-afrikah-songchainn': [['(?<!i)(?<!i )man africa', 'IMan Afrikah'], ['uh latents', 'uh talents'], ['with the letter', 'with the latter'], ['zao(?! discord)', 'Zaal', /\bZao\b/], ['generics', 'Gneric'], ['generic vibes', 'Gneric Vibez'], ['against generic', 'against Gneric'], ['nemesis', 'N3M3SIS'], ['nda', 'N6A'], ['wwe', 'WWA'], ["it's a pan", "it's a pun"]],
};
const MARK = /\[\d\d:\d\d:\d\d\]/g, GAP = '(?:\\s+(?:\\[\\d\\d:\\d\\d:\\d\\d\\]\\s*)?)';
const turn = (text, [from, to, only]) => text.replace(new RegExp(`(?<![\\w@/.-])${from.replace(/ (?![^(]*\?<)/g, GAP)}(?![\\w/]|\\.(?:com|xyz|eth|fun|io))`, 'gi'), (was) => (was === to || (only && !only.test(was)) ? was : [to, ...(was.match(MARK) ?? [])].join(' ')));
let total = 0;
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.md'))) {
  const all = fs.readFileSync(DIR + f, 'utf8'), at = all.indexOf('## Transcript'); if (at < 0) continue;
  let text = all.slice(at); const was = text, marks = (t) => (t.match(MARK) ?? []).join();
  for (const rule of [...(ONE[f.slice(0, -3)] ?? []), ...ALL]) text = turn(text, rule);
  if (marks(text) !== marks(was)) throw new Error(`${f}: a time mark went missing`); if (text === was) continue;
  total++; console.log(check ? 'needs fixing' : 'fixed', f); if (!check) fs.writeFileSync(DIR + f, all.slice(0, at) + text);
}
if (check && total) process.exit(1);
