/** Navy page top. It is tall only while the page has nothing else to show. */
export default function Masthead({ title, isTall = false, children }) {
  return (
    <section className={`masthead${isTall ? ' masthead--tall' : ''}`}>
      <div className="container">
        <h1 className="masthead__title">{title}</h1>
        {children}
      </div>
    </section>
  )
}
