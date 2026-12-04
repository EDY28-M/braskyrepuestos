import test from 'node:test'
import assert from 'node:assert/strict'
import { QueryClient } from '@tanstack/react-query'
import { initializePublicQueryCache, PUBLIC_CACHE_KEY, PUBLIC_CACHE_MAX_AGE } from '../../src/lib/publicQueryCache.js'

const pause = () => new Promise(resolve => setTimeout(resolve, 250))
const cacheKey = `${PUBLIC_CACHE_KEY}:real`
function memoryStorage() {
  const items = new Map()
  return {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: key => items.delete(key),
  }
}
const client = () => new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })

test('recovers public data synchronously after reload and excludes private data', async () => {
  const storage = memoryStorage(), first = client()
  const stop = initializePublicQueryCache(first, { storage })
  first.setQueryData(['public-featured-products', { pageSize: 20 }], { items: [{ id: 1, producto: 'Filtro' }] })
  first.setQueryData(['users'], [{ name: 'Private user' }])
  first.setQueryData(['products'], [{ internal: 'Private inventory' }])
  await pause()
  const serialized = storage.getItem(cacheKey)
  assert.ok(serialized.includes('Filtro'))
  assert.ok(!serialized.includes('Private'))
  const second = client(), stopSecond = initializePublicQueryCache(second, { storage })
  assert.equal(second.getQueryData(['public-featured-products', { pageSize: 20 }]).items[0].producto, 'Filtro')
  assert.equal(second.getQueryData(['users']), undefined)
  stop(); stopSecond(); first.clear(); second.clear()
})

test('expired or corrupt caches never prevent a fresh page load', () => {
  for (const value of ['broken-json', JSON.stringify({ version: 1, timestamp: Date.now() - PUBLIC_CACHE_MAX_AGE - 1, queries: [] })]) {
    const storage = memoryStorage(), queryClient = client()
    storage.setItem(cacheKey, value)
    const stop = initializePublicQueryCache(queryClient, { storage })
    assert.equal(queryClient.getQueryCache().getAll().length, 0)
    stop(); queryClient.clear()
  }
})

test('storage limits cannot break the live catalog', async () => {
  const queryClient = client()
  const storage = { getItem: () => null, removeItem: () => {}, setItem: () => { throw new Error('Quota exceeded') } }
  const stop = initializePublicQueryCache(queryClient, { storage })
  queryClient.setQueryData(['public-products'], { items: [{ id: 1 }] })
  await pause()
  assert.equal(queryClient.getQueryData(['public-products']).items[0].id, 1)
  stop(); queryClient.clear()
})

test('bounds persisted public search results and omits expired queries', async () => {
  const storage = memoryStorage(), queryClient = client(), stop = initializePublicQueryCache(queryClient, { storage })
  queryClient.setQueryData(['public-products', 'expired'], { items: [] }, { updatedAt: Date.now() - PUBLIC_CACHE_MAX_AGE - 1 })
  for (let i = 0; i < 60; i++) queryClient.setQueryData(['public-products', { q: `Search ${i}` }], { items: [{ id: i }] })
  await pause()
  const saved = JSON.parse(storage.getItem(cacheKey))
  assert.equal(saved.queries.length, 40)
  assert.ok(!JSON.stringify(saved).includes('expired'))
  stop(); queryClient.clear()
})
