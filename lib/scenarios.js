import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';
import { BASE_URL, authHeaders } from './config.js';

// Vlastní metriky: kolik pizz se objednalo a kolik kalorií měly.
export const pizzasOrdered = new Counter('pizzas_ordered');
export const pizzaCalories = new Trend('pizza_calories');

const TOOLS = ['Knife', 'Pizza cutter', 'Scissors'];
const INGREDIENTS = ['Pepperoni', 'Salami', 'Anchovies', 'Pineapple', 'Shrimp'];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Návštěvník si prohlédne web: úvodní stránka, citáty, nástroje. */
export function browse() {
  group('browse', () => {
    const home = http.get(`${BASE_URL}/`, { tags: { type: 'read', name: 'home' } });
    check(home, { 'home: status 200': (r) => r.status === 200 });

    const quotes = http.get(`${BASE_URL}/api/quotes`, { tags: { type: 'read', name: 'quotes' } });
    check(quotes, {
      'quotes: status 200': (r) => r.status === 200,
      'quotes: list is not empty': (r) => r.json('quotes').length > 0,
    });

    const tools = http.get(`${BASE_URL}/api/tools`, {
      ...authHeaders(__VU),
      tags: { type: 'read', name: 'tools' },
    });
    check(tools, { 'tools: contains Pizza cutter': (r) => r.json('tools').includes('Pizza cutter') });
  });
  sleep(1);
}

/**
 * Zákazník si nechá doporučit pizzu podle omezení a ohodnotí ji.
 * Kromě rychlosti se ověřuje, že výsledek omezení opravdu splňuje.
 */
export function orderAndRate() {
  group('order pizza', () => {
    const restrictions = {
      maxCaloriesPerSlice: 600 + Math.floor(Math.random() * 400),
      mustBeVegetarian: Math.random() < 0.3,
      excludedIngredients: [pick(INGREDIENTS)],
      excludedTools: [pick(TOOLS)],
      maxNumberOfToppings: 5,
      minNumberOfToppings: 2,
    };

    const res = http.post(`${BASE_URL}/api/pizza`, JSON.stringify(restrictions), {
      ...authHeaders(__VU),
      tags: { type: 'order', name: 'pizza' },
    });

    const ok = check(res, {
      'pizza: status 200': (r) => r.status === 200,
      'pizza: calories within limit': (r) => r.json('calories') <= restrictions.maxCaloriesPerSlice,
      'pizza: excluded tool not used': (r) => !restrictions.excludedTools.includes(r.json('pizza.tool')),
      'pizza: excluded ingredient missing': (r) =>
        !r.json('pizza.ingredients').some((i) => restrictions.excludedIngredients.includes(i.name)),
      'pizza: vegetarian when requested': (r) =>
        !restrictions.mustBeVegetarian || r.json('pizza.ingredients').every((i) => i.vegetarian),
    });
    if (!ok || res.status !== 200) {
      return;
    }
    pizzasOrdered.add(1);
    pizzaCalories.add(res.json('calories'));

    sleep(1);

    const rating = http.post(
      `${BASE_URL}/api/ratings`,
      JSON.stringify({ stars: 1 + Math.floor(Math.random() * 5), pizza_id: res.json('pizza.id') }),
      { ...authHeaders(__VU), tags: { type: 'order', name: 'rating' } },
    );
    check(rating, { 'rating: status 201 or 200': (r) => r.status === 201 || r.status === 200 });
  });
  sleep(1);
}
