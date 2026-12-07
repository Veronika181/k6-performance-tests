// Smoke test: 1 uživatel, krátce. Ověří, že systém funguje a skripty jsou v pořádku.
import { THRESHOLDS } from '../lib/config.js';
import { browse, orderAndRate } from '../lib/scenarios.js';

export const options = {
  vus: 1,
  duration: '30s',
  thresholds: THRESHOLDS,
};

export default function () {
  browse();
  orderAndRate();
}
