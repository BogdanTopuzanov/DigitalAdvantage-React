export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-10-04'

// Fallbacks are required: the hosted Studio bundle is built without .env.local / Vercel env,
// so it must carry its project coordinates itself (they are public, they ship to the browser).
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'nfvayn7g'
