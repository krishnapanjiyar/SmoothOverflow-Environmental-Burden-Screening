import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const buildAzureUrl = (
  endpoint: string,
  deployment: string,
  apiVersion: string,
): string =>
  `${endpoint.replace(/\/$/, '')}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const azureEndpoint = env.VITE_AZURE_OPENAI_ENDPOINT ?? ''
  const azureDeployment = env.VITE_AZURE_OPENAI_DEPLOYMENT ?? ''
  const azureApiVersion = env.VITE_AZURE_OPENAI_API_VERSION ?? '2024-10-21'
  const azureApiKey = env.VITE_AZURE_OPENAI_API_KEY ?? ''

  return {
    plugins: [
      react(),
      {
        name: 'azure-openai-dev-proxy',
        configureServer(server) {
          server.middlewares.use(
            '/api/azure-openai/chat/completions',
            async (req, res) => {
              if (req.method !== 'POST') {
                res.statusCode = 405
                res.end('Method Not Allowed')
                return
              }

              if (!azureEndpoint || !azureDeployment || !azureApiKey) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json')
                res.end(
                  JSON.stringify({
                    error:
                      'Azure dev proxy is not configured. Set VITE_AZURE_OPENAI_ENDPOINT, VITE_AZURE_OPENAI_DEPLOYMENT, and VITE_AZURE_OPENAI_API_KEY in .env.',
                  }),
                )
                return
              }

              const bodyChunks: Uint8Array[] = []
              for await (const chunk of req) {
                bodyChunks.push(
                  typeof chunk === 'string' ? Buffer.from(chunk) : chunk,
                )
              }
              const requestBody = Buffer.concat(bodyChunks).toString('utf8')

              try {
                const upstreamResponse = await fetch(
                  buildAzureUrl(
                    azureEndpoint,
                    azureDeployment,
                    azureApiVersion,
                  ),
                  {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'api-key': azureApiKey,
                    },
                    body: requestBody,
                  },
                )

                const responseText = await upstreamResponse.text()
                res.statusCode = upstreamResponse.status
                res.setHeader(
                  'Content-Type',
                  upstreamResponse.headers.get('content-type') ??
                    'application/json',
                )
                res.end(responseText)
              } catch (error) {
                const message =
                  error instanceof Error ? error.message : 'Unknown proxy error'
                res.statusCode = 502
                res.setHeader('Content-Type', 'application/json')
                res.end(
                  JSON.stringify({
                    error: `Azure proxy request failed: ${message}`,
                  }),
                )
              }
            },
          )
        },
      },
    ],
  }
})
