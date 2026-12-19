/*
  Nodes of the 3D service map in the hero. Each one is a part of a system on this page,
  and its note repeats a fact from the case studies.
*/

export interface MapNode {
  id: string
  name: string
  kicker: string
  note: string
  /** Position on a unit sphere-ish layout. */
  p: [number, number, number]
  core?: boolean
}

export const mapNodes: MapNode[] = [
  { id: 'api', name: 'API gateway', kicker: 'Go · Gin', note: 'About 300 routes in the Celebut rebuild, one module per domain.', p: [0, 0, 0], core: true },
  { id: 'ledger', name: 'Ledger', kicker: 'double-entry', note: 'Every cash move is two entries that must balance. Wallet balances are read from it.', p: [0.95, 0.35, 0.3] },
  { id: 'wallets', name: 'Wallets', kicker: 'multi-currency', note: 'Cash, pending and withdrawable balances, held until a celebration ends.', p: [0.55, -0.65, 0.6] },
  { id: 'payouts', name: 'Payouts', kicker: '−40% processing time', note: 'At Weeshr, payout processing time dropped by 40%.', p: [1.0, -0.4, -0.55] },
  { id: 'webhooks', name: 'Webhooks', kicker: 'Paystack', note: 'Payments confirmed by webhook, with a backup re-check job.', p: [-0.6, 0.8, -0.6] },
  { id: 'queue', name: 'Job queue', kicker: 'River · asynq', note: 'Retries, refunds and sends run off the request path.', p: [0.1, 0.95, -0.85] },
  { id: 'redis', name: 'Redis', kicker: 'cache · locks', note: 'Rate limits, idempotency keys and hot reads.', p: [-0.95, -0.2, 0.55] },
  { id: 'postgres', name: 'PostgreSQL', kicker: 'source of truth', note: 'Migrations, constraints and the ledger tables.', p: [0.35, 0.3, -1.05] },
  { id: 'ai', name: 'AI router', kicker: 'Nimi', note: 'Sends each request to the cheapest model that can do it, with fallback.', p: [-0.85, -0.7, -0.35] },
  { id: 'realtime', name: 'Realtime', kicker: 'Centrifuge · Socket.IO', note: 'Live feeds, chat and notifications over WebSockets.', p: [-0.25, -1.0, 0.2] },
]

export const mapEdges: [string, string][] = [
  ['api', 'ledger'], ['api', 'wallets'], ['api', 'ai'], ['api', 'realtime'], ['api', 'redis'],
  ['wallets', 'ledger'], ['ledger', 'postgres'], ['payouts', 'ledger'], ['payouts', 'queue'],
  ['webhooks', 'queue'], ['webhooks', 'api'], ['queue', 'postgres'], ['ai', 'postgres'],
  ['realtime', 'redis'], ['api', 'payouts'],
]
