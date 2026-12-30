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
    rows.length === 0 ? 'No early buyers recorded yet.' : table(rows, [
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
  let limit = 20;
  if (args.limit !== undefined) {
    const ok = typeof args.limit === 'number' ? Number.isInteger(args.limit) : typeof args.limit === 'string' && /^\d+$/.test(args.limit);
    limit = Number(args.limit);
    if (!ok || limit < 1 || limit > 50) throw new Error('Invalid --limit value "' + args.limit + '". Expected an integer from 1 to 50.\n' + USAGE);
  }
  const data = await firstBuyers(args._[0], { limit });
  return { data, text: view(data) };
}
