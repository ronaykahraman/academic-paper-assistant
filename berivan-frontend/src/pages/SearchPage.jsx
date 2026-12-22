import { useCallback } from 'react'
import Masthead from '../components/Masthead.jsx'
import SearchForm from '../components/SearchForm.jsx'
import SearchResults from '../components/SearchResults.jsx'
import { usePaperSearch } from '../hooks/usePaperSearch.js'

export default function SearchPage() {
  const { search, runSearch } = usePaperSearch()

  const handleRetry = useCallback(
    () => runSearch(search.query),
    [runSearch, search.query],
  )

  return (
    <>
      <Masthead title="Find academic papers" isTall={search.status === 'idle'}>
        <SearchForm
          onSearch={runSearch}
          isLoading={search.status === 'loading'}
        />
      </Masthead>
      <SearchResults search={search} onRetry={handleRetry} />
    </>
  )
}
