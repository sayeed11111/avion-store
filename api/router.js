// The single Vercel Function. vercel.json sends every /api/* request here.
import { handle } from '../server/router.js'

export const GET = handle
export const POST = handle
export const PATCH = handle
export const DELETE = handle
