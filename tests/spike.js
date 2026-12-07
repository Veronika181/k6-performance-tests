// Spike test: náhlý krátký nárůst objednávek (např. reklama v televizi).
// Sleduje, jestli se systém po špičce vrátí k normálním časům odezvy.
import { THRESHOLDS } from '../lib/config.js';
import { orderAndRate } from '../lib/scenarios.js';

export const options = {
  stages: [
    { duration: '10s', target: 1 },
    { duration: '10s', target: 10 },
    { duration: '20s', target: 10 },
    { duration: '10s', target: 1 },
    { duration: '20s', target: 1 },
  ],
  thresholds: {
    ...THRESHOLDS,
    'http_req_duration{type:order}': ['p(95)<1500'],
  },
};

export default function () {
  orderAndRate();
}
