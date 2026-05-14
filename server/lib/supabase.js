const { createClient } = require('@supabase/supabase-js')

let supabase = null

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY

if (url && key && url.startsWith('http')) {
  supabase = createClient(url, key)
} else {
  console.warn('⚠️  Supabase not configured — set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env')
  // Create a mock supabase client that returns empty data
  const mockResponse = { data: null, error: { message: 'Supabase not configured' } }
  const mockChain = {
    select: () => mockChain,
    insert: () => mockChain,
    update: () => mockChain,
    delete: () => mockChain,
    eq: () => mockChain,
    order: () => mockChain,
    limit: () => mockChain,
    single: () => Promise.resolve(mockResponse),
    then: (resolve) => resolve(mockResponse),
  }
  supabase = {
    from: () => mockChain,
    storage: {
      from: () => ({
        upload: () => Promise.resolve(mockResponse),
        createSignedUrl: () => Promise.resolve(mockResponse),
      }),
    },
  }
}

module.exports = supabase
