# k6 performance tests

[![k6 performance tests](https://github.com/Veronika181/k6-performance-tests/actions/workflows/k6.yml/badge.svg)](https://github.com/Veronika181/k6-performance-tests/actions/workflows/k6.yml)

Performance tests written in **[k6](https://k6.io)** (JavaScript) for [QuickPizza](https://quickpizza.grafana.com), a public demo app from Grafana built for practising load testing. The tests run in GitHub Actions and publish HTML reports.

📊 **Latest reports:** [veronika181.github.io/k6-performance-tests](https://veronika181.github.io/k6-performance-tests/)

## What is tested

| Test | Load profile | Purpose |
|---|---|---|
| `smoke.js` | 1 user, 30 s | The system works and the scripts are correct. Runs on every pull request. |
| `load.js` | two scenarios at once: up to 6 browsing users (ramping) + 2 orders per second (constant arrival rate), 90 s | Normal traffic. Checks response times under a realistic mix of users. |
| `spike.js` | 1 → 10 → 1 users within a minute | Sudden burst of orders. Does the system recover after the peak? |

Two user journeys (`lib/scenarios.js`):

- **Browse:** home page, quotes, tools.
- **Order and rate:** ask for a pizza recommendation with random restrictions, then rate it.

Load is intentionally small (max. 10 virtual users): the target is a shared public demo.

## Not just speed: functional checks under load

Every response is checked, not only timed. For each pizza the test verifies that the recommendation **really respects the restrictions** it was asked for:

- calories within the limit,
- the excluded tool is not used,
- the excluded ingredient is missing,
- only vegetarian ingredients when vegetarian was requested.

## Thresholds (SLOs)

Defined once in `lib/config.js`. If any is broken, k6 exits with an error and CI fails.

| Metric | Threshold |
|---|---|
| Failed requests | < 1 % |
| Read requests (`type:read`) | p95 < 500 ms |
| Orders (`type:order`) | p95 < 1 s, p99 < 2 s |
| Checks | > 99 % pass |
| Pizzas ordered in the load test | > 100 |

Custom metrics: `pizzas_ordered` (counter) and `pizza_calories` (trend).

## Running locally

Install k6 ([instructions](https://grafana.com/docs/k6/latest/set-up/install-k6/)), then:

```
k6 run tests/smoke.js
k6 run tests/load.js
k6 run -e BASE_URL=http://localhost:3333 tests/smoke.js        # another target
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=report.html k6 run tests/load.js   # HTML report
```

## CI

`.github/workflows/k6.yml`:

- pull request: smoke test,
- push to `main`, weekly schedule and manual run: smoke + load + spike,
- HTML reports (k6 web dashboard) and JSON summaries are published to GitHub Pages.

## Project structure

```
lib/config.js       # base URL, auth, shared thresholds
lib/scenarios.js    # user journeys, checks, custom metrics
tests/smoke.js      # 1 user
tests/load.js       # two parallel scenarios
tests/spike.js      # sudden burst
```

## Author

Veronika Ondrušová · QA Automation Engineer · [LinkedIn](https://www.linkedin.com/in/veronika-obrtelov%C3%A1/) · [Portfolio](https://veronika181.github.io/)
