-- KEYS[1] answer lock
-- KEYS[2] session answers HASH
-- KEYS[3] session leaderboard ZSET
-- KEYS[4] global leaderboard ZSET
-- KEYS[5] player statistics HASH
-- ARGV[1] lock ttl seconds
-- ARGV[2] answer field
-- ARGV[3] answer JSON
-- ARGV[4] score earned
-- ARGV[5] user id
-- ARGV[6] is correct: 1/0

local locked = redis.call('SET', KEYS[1], '1', 'NX', 'EX', ARGV[1])
if not locked then
  return {0, 'DUPLICATE'}
end

redis.call('HSET', KEYS[2], ARGV[2], ARGV[3])
local sessionScore = redis.call('ZINCRBY', KEYS[3], ARGV[4], ARGV[5])
local globalScore = redis.call('ZINCRBY', KEYS[4], ARGV[4], ARGV[5])
redis.call('HINCRBY', KEYS[5], 'answered', 1)
if ARGV[6] == '1' then
  redis.call('HINCRBY', KEYS[5], 'correct', 1)
end
return {1, sessionScore, globalScore}
