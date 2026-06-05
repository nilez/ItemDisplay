import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { PricingProvider } from './context/PricingContext.tsx'

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
    <PricingProvider>
      <App />
    </PricingProvider>    
  // </StrictMode
)
