import { useEffect, useRef } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import { useHashRoute } from './hooks/useHashRoute.js'
import { usePdfChat } from './hooks/usePdfChat.js'
import { usePdfUpload } from './hooks/usePdfUpload.js'
import PdfUploadPage from './pages/PdfUploadPage.jsx'
import SearchPage from './pages/SearchPage.jsx'

const TITLES = {
  search: 'Academic Paper Assistant',
  upload: 'PDF Upload | Academic Paper Assistant',
}

export default function App() {
  const route = useHashRoute()
  const pdfUpload = usePdfUpload()
  const pdfChat = usePdfChat(pdfUpload.state.result)
  const mainRef = useRef(null)
  const shownRouteRef = useRef(route)

  useEffect(() => {
    document.title = TITLES[route]
    if (shownRouteRef.current === route) return
    shownRouteRef.current = route
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [route])

  function handleSkip(event) {
    // The address holds the page name, so the link must not change it.
    event.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={handleSkip}>
        Skip to main content
      </a>
      <Header route={route} />
      <main ref={mainRef} id="main" tabIndex={-1}>
        {/* Stays mounted, so results and summaries survive a page change. */}
        <div hidden={route !== 'search'}>
          <SearchPage />
        </div>
        {route === 'upload' && <PdfUploadPage upload={pdfUpload} chat={pdfChat} />}
      </main>
      <Footer />
    </div>
  )
}
