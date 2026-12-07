// Zátěžový test: dva typy uživatelů najednou.
// Zátěž je záměrně malá (nejvýš 10 virtuálních uživatelů), protože cíl je veřejné demo.
import { THRESHOLDS } from '../lib/config.js';
import { browse, orderAndRate } from '../lib/scenarios.js';

export const options = {
  scenarios: {
    // Návštěvníci, kteří si web jen prohlížejí: rozjezd, ustálená zátěž, dojezd.
    browsers: {
      executor: 'ramping-vus',
      exec: 'browsers',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 6 },
        { duration: '1m', target: 6 },
        { duration: '20s', target: 0 },
      ],
    },
    // Objednávky přicházejí stálým tempem nezávisle na rychlosti odpovědí.
    orders: {
      executor: 'constant-arrival-rate',
      exec: 'orders',
      rate: 2,
      timeUnit: '1s',
      duration: '1m30s',
      preAllocatedVUs: 4,
      maxVUs: 10,
    },
  },
  thresholds: {
    ...THRESHOLDS,
    pizzas_ordered: ['count>100'], // za 90 s se musí stihnout aspoň 100 objednávek
  },
};

export function browsers() {
  browse();
}

export function orders() {
  orderAndRate();
}
