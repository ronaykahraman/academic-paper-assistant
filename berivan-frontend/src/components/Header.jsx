import BrandMark from './BrandMark.jsx'

const LINKS = [
  { route: 'search', href: '#/', label: 'Paper Search' },
  { route: 'upload', href: '#/upload', label: 'PDF Upload' },
]

export default function Header({ route }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a className="brand" href="#/">
          <BrandMark className="brand__mark" />
          Academic Paper Assistant
        </a>
        <nav className="site-nav" aria-label="Main">
          {LINKS.map((link) => (
            <a
              key={link.route}
              href={link.href}
              aria-current={link.route === route ? 'page' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
