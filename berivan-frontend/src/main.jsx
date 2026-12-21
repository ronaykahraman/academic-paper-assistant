import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/global.css'
import './styles/layout.css'
import './styles/search.css'
import './styles/paper-card.css'
import './styles/ranking.css'
import './styles/summary.css'
import './styles/pdf.css'
import './styles/chat.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
