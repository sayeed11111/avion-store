import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Runs the same API handler as Vercel (server/router.js) inside `npm run dev` and `npm run preview`.
// Locally it uses the file database in .data/, never the real one.
function localApi() {
  const middleware = async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next()
    try {
      const { handle } = await import('./server/router.js')
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      const headers = new Headers()
      for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
      const request = new Request(`http://localhost${req.url}`, {
        method: req.method,
        headers,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
      })
      const response = await handle(request)
      res.statusCode = response.status
      response.headers.forEach((value, name) => res.setHeader(name, value))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) {
      console.error(error)
      res.statusCode = 500
      res.end(JSON.stringify({ error: 'Local API crashed' }))
    }
  }
  return {
    name: 'local-api',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}

export default defineConfig({
  plugins: [react(), localApi()],
})
