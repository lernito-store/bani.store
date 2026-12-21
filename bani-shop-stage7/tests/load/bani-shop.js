import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const TARGET_VUS = Number(__ENV.TARGET_VUS || 1000);
const DURATION = __ENV.DURATION || '2m';
const failureRate = new Rate('bani_failed_checks');
const responseTime = new Trend('bani_response_time', true);

if (!Number.isSafeInteger(TARGET_VUS) || TARGET_VUS < 1 || TARGET_VUS > 10_000_000) {
  throw new Error('TARGET_VUS must be an integer between 1 and 10000000');
}

export const options = {
  scenarios: {
    storefront_concurrency: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: Math.max(1, Math.round(TARGET_VUS * 0.05)) },
        { duration: '3m', target: Math.max(1, Math.round(TARGET_VUS * 0.20)) },
        { duration: '3m', target: Math.max(1, Math.round(TARGET_VUS * 0.50)) },
        { duration: '3m', target: Math.max(1, Math.round(TARGET_VUS * 0.75)) },
        { duration: '5m', target: TARGET_VUS },
        { duration: DURATION, target: TARGET_VUS },
        { duration: '2m', target: 0 }
      ],
      gracefulRampDown: '30s'
    }
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1500', 'p(99)<3000'],
    bani_failed_checks: ['rate<0.01']
  },
  userAgent: 'BaniShop-LoadTest/1.0'
};

export default function () {
  const chooseProducts = Math.random() < 0.75;
  const url = chooseProducts ? `${BASE_URL}/api/products` : `${BASE_URL}/api/health`;
  const response = http.get(url, { tags: { endpoint: chooseProducts ? 'products' : 'health' }, timeout: '15s' });
  const valid = check(response, {
    'status is 200': r => r.status === 200,
    'response is JSON': r => (r.headers['Content-Type'] || '').includes('application/json'),
    'products payload is shaped': r => !chooseProducts || (() => {
      try { return Array.isArray(r.json('products')); } catch { return false; }
    })(),
    'health payload is okay': r => chooseProducts || (() => {
      try { return r.json('ok') === true; } catch { return false; }
    })()
  });
  failureRate.add(!valid);
  responseTime.add(response.timings.duration);
  sleep(2);
}
