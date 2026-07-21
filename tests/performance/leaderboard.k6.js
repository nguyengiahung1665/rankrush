import http from 'k6/http'
import { check, sleep } from 'k6'
import exec from 'k6/execution'

export const options = {
  scenarios: {
    concurrent_score_updates: {
      executor: 'constant-vus',
      vus: 100,
      duration: '15s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
}

const baseUrl = __ENV.BASE_URL || 'http://localhost:5000'

export function setup() {
  const login = http.post(`${baseUrl}/api/auth/login`, JSON.stringify({
    emailOrUsername: __ENV.USERNAME || 'admin',
    password: __ENV.PASSWORD || 'Admin@123',
  }), { headers: { 'Content-Type': 'application/json' } })
  check(login, { 'admin login 200': response => response.status === 200 })
  return { token: login.json('data.token') }
}

export default function (data) {
  const playerNumber = (exec.vu.idInTest % 60) + 2
  const userId = `U${String(playerNumber).padStart(3, '0')}`
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${data.token}` }

  const update = http.post(`${baseUrl}/api/performance/score`, JSON.stringify({
    sessionId: 'S001', userId, increment: (exec.scenario.iterationInTest % 10) + 1,
  }), { headers })
  check(update, { 'ZINCRBY success': response => response.status === 200 })

  const top10 = http.get(`${baseUrl}/api/leaderboards/S001/top10`, { headers })
  check(top10, { 'Top 10 success': response => response.status === 200 && response.json('data.top10').length <= 10 })
  sleep(0.1)
}

export function handleSummary(data) {
  return {
    'tests/results/performance-summary.json': JSON.stringify(data, null, 2),
    stdout: `\nK6 hoàn tất. http_req_failed=${data.metrics.http_req_failed.values.rate}; p95=${data.metrics.http_req_duration.values['p(95)']} ms\n`,
  }
}
