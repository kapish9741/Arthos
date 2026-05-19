import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './styles/tokenomi.css'
import './styles/markets.css'
import './styles/motion.css'
import App from './App.tsx'
import { CurrencyProvider } from './context/CurrencyContext'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      // The free CoinGecko API is rate-limited: don't hammer it after a 429/404,
      // and retry network failures (often disguised 429s) only once.
      retry: (failureCount, error) => {
        const status = (error as { status?: number })?.status
        if (status === 429 || status === 404) return false
        return failureCount < (status === 0 ? 1 : 2)
      },
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {/* Animations follow the visitor's "reduce motion" system setting. */}
        <MotionConfig reducedMotion="user">
          <CurrencyProvider>
            <App />
          </CurrencyProvider>
        </MotionConfig>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
