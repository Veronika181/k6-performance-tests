// Společné nastavení pro všechny testy.
// Cílový systém: QuickPizza (https://quickpizza.grafana.com), veřejná demo aplikace
// od Grafany určená právě k nácviku zátěžových testů. Jiný cíl: k6 run -e BASE_URL=...
export const BASE_URL = __ENV.BASE_URL || 'https://quickpizza.grafana.com';

// QuickPizza přijme libovolný 16znakový token; každý virtuální uživatel má vlastní.
export function tokenFor(vu) {
  return `k6vu${String(vu).padStart(12, '0')}`;
}

export function authHeaders(vu) {
  return {
    headers: {
      Authorization: `Token ${tokenFor(vu)}`,
      'Content-Type': 'application/json',
    },
  };
}

// Výkonnostní cíle (SLO). Když je překročí, k6 skončí s chybou a CI zčervená.
export const THRESHOLDS = {
  http_req_failed: ['rate<0.01'], // méně než 1 % chybných požadavků
  'http_req_duration{type:read}': ['p(95)<500'], // čtení: 95 % do 500 ms
  'http_req_duration{type:order}': ['p(95)<1000', 'p(99)<2000'], // objednávka pizzy
  checks: ['rate>0.99'], // funkční kontroly odpovědí
};
