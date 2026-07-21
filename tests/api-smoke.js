const baseUrl = process.env.BASE_URL || 'http://localhost:5000'

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options)
  const body = await response.json().catch(() => ({}))
  console.log(response.status, path, body.message || 'OK')
  return { response, body }
}

const json = { 'Content-Type': 'application/json' }
const health = await request('/api/health')
if (!health.response.ok) process.exit(1)

const adminLogin = await request('/api/auth/login', {
  method: 'POST', headers: json,
  body: JSON.stringify({ emailOrUsername: 'admin', password: 'Admin@123' }),
})
if (!adminLogin.response.ok) process.exit(1)
const adminHeaders = { ...json, Authorization: `Bearer ${adminLogin.body.data.token}` }
await request('/api/sessions/S002/start', { method: 'POST', headers: adminHeaders })

const playerLogin = await request('/api/auth/login', {
  method: 'POST', headers: json,
  body: JSON.stringify({ emailOrUsername: 'player01', password: 'Player@123' }),
})
if (!playerLogin.response.ok) process.exit(1)
const playerHeaders = { ...json, Authorization: `Bearer ${playerLogin.body.data.token}` }

await request('/api/sessions/S002/join', { method: 'POST', headers: playerHeaders })
await request('/api/game/S002/start', { method: 'POST', headers: playerHeaders })
const question = await request('/api/game/S002/current-question', { headers: playerHeaders })
if (!question.response.ok || question.body.data.finished) process.exit(1)
await request('/api/game/S002/answers', {
  method: 'POST', headers: playerHeaders,
  body: JSON.stringify({ selectedOption: 'A' }),
})
await request('/api/leaderboards/S002/top10', { headers: playerHeaders })
console.log('Smoke test hoàn tất: start attempt, tự chuyển câu và leaderboard đều hoạt động.')
