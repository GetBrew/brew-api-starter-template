import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createBrewClient } from '@brew.new/sdk'
import { getAdminOverview, pageCount } from '../src/lib/admin-overview'

test('the welcome picker lists only ready designs and sendable marketing domains', async () => {
  const requests: Array<URL> = []
  const brew = createBrewClient({
    apiKey: 'test-only',
    baseUrl: 'https://example.invalid/api',
    maxRetries: 0,
    fetch: async (url) => {
      const request = new URL(String(url))
      requests.push(request)
      if (request.pathname.endsWith('/contacts/search')) {
        return Response.json({ count: 41 })
      }
      return Response.json({
        data: [],
        pagination: { limit: 20, cursor: null, hasMore: false },
      })
    },
  })

  const overview = await getAdminOverview(brew)
  assert.equal(overview.count, 41)
  assert.equal(requests.length, 4)
  const emails = requests.find((url) => url.pathname === '/api/v1/emails')
  assert.ok(emails)
  assert.equal(emails.searchParams.get('status'), 'ready')
  const domains = requests.find((url) => url.pathname === '/api/v1/domains')
  assert.ok(domains)
  assert.equal(domains.searchParams.get('sendableOnly'), 'true')
  assert.equal(domains.searchParams.get('sendingPurpose'), 'marketing')
})

test('a partial page is labelled as a lower bound without fetching the rest', () => {
  const data = [{}, {}]
  assert.equal(pageCount({ data, pagination: { hasMore: true } }), '2+')
  assert.equal(pageCount({ data, pagination: { hasMore: false } }), '2')
  assert.equal(pageCount({ data: [], pagination: { hasMore: false } }), '0')
})
