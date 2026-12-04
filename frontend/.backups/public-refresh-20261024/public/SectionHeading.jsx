export default function SectionHeading({ eyebrow, title, description, align = 'center', id, children }) {
  return (
    <header className={`pf-section-head${align === 'left' ? ' pf-section-head--left' : ''}`}>
      {eyebrow ? <span className="pf-section-head__eyebrow">{eyebrow}</span> : null}
      <h2 className="pf-section-head__title" id={id}>{title}</h2>
      {description ? <p className="pf-section-head__desc">{description}</p> : null}
      {children}
    </header>
  )
}
