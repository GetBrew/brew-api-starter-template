import type { BrewClient } from '@brew.new/sdk'

export async function getAdminOverview(brew: BrewClient) {
  const [domains, emails, count, audiences] = await Promise.all([
    brew.domains.list({ sendableOnly: true, sendingPurpose: 'marketing' }),
    brew.emails.list({ status: 'ready' }),
    brew.contacts.count(),
    brew.audiences.list(),
  ])
  return { domains, emails, count, audiences }
}

export function pageCount(page: {
  readonly data: ReadonlyArray<unknown>
  readonly pagination: { readonly hasMore: boolean }
}): string {
  return page.pagination.hasMore ? `${page.data.length}+` : String(page.data.length)
}
