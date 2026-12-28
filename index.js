import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
import { usd, pct, num, short, ago, yes, table } from './lib/format.js';
export { API, KEY_URL, MemecoinApiError };
export const USAGE = 'Usage: pumpfun-sniper-checker <mint> [--limit 20] [--json]';

/** The first wallets that bought, in order. */
export const firstBuyers = (mint, { limit = 20, ...o } = {}) => call('/v1/memecoin/token/' + addr(mint, 'mint') + '/first-buyers', { ...o, query: { limit } });

export function view(d) {
  const rows = d.first_buyers || [];
  const snipers = rows.filter((b) => !b.is_creator && b.slots_after_launch != null && b.slots_after_launch <= 2);
  const supply = snipers.some((b) => b.pct_supply == null)
    ? 'supply unknown'
    : num(snipers.reduce((sum, b) => sum + Number(b.pct_supply), 0)) + '% of supply';
  return [
    'Coin: ' + d.mint + '   creator: ' + d.creator,
    snipers.length + ' of the first ' + rows.length + ' buyers bought within 2 slots of launch (' + supply + ').',
    '',
    table(rows, [
      ['#', (b) => b.rank],
      ['WALLET', (b) => (b.wallet ?? '-') + (b.is_creator ? ' (dev)' : '')],
      ['SOL', (b) => num(b.sol, 3)],
      ['SUPPLY', (b) => b.pct_supply == null ? '-' : num(b.pct_supply) + '%'],
      ['SLOTS IN', (b) => b.slots_after_launch],
    ]),
  ].join('\n');
}

export async function run(args) {
  if (!args._[0]) throw new Error(USAGE);
  const data = await firstBuyers(args._[0], { limit: Number(args.limit) || 20 });
  return { data, text: view(data) };
}
