import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BRAND } from '../../app/brand.js'
import {
  IconArrowRight,
  IconChevronRight,
  IconClose,
  IconMenu,
  IconSearch,
  IconTruck,
  IconWhatsApp
} from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

export default function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const searchInput = useRef(null)

  useEffect(() => {
    if (!menuOpen && !searchOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen, searchOpen])

  useEffect(() => {
    if (!searchOpen) return undefined
    const timer = window.setTimeout(() => searchInput.current?.focus(), 40)
    return () => window.clearTimeout(timer)
  }, [searchOpen])

  const handleSearch = (event) => {
    event.preventDefault()
    const value = query.trim()
    setSearchOpen(false)
    navigate(value ? `/repuestos?q=${encodeURIComponent(value)}` : '/repuestos')
  }

  const isHome = location.pathname === '/'
  const isCatalog = location.pathname.startsWith('/repuestos') || location.pathname.startsWith('/productos')

  return (
    <>
      <div className="pf-announcement">
        <div className="pf-container pf-announcement__inner">
          <span className="pf-announcement__left">
            <IconTruck />
            <b>Despacho diario</b>
            <span className="pf-announcement__sep" aria-hidden="true" />
            <span>Ate, Lima · Todo el Perú</span>
          </span>
          <a className="pf-announcement__right" href="/#contacto">
            Contáctanos <IconArrowRight />
          </a>
        </div>
      </div>

      <header className="pf-header">
        <div className="pf-container pf-header__inner">
          <button
            type="button"
            className="pf-iconbtn pf-header__burger"
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <IconMenu />
          </button>

          <Link to="/" className="pf-header__logo" aria-label="BRAKSY Repuestos, inicio">
            <img src="/brand/braksy-blanco-compact.png" alt="BRAKSY Repuestos" />
          </Link>

          <nav className="pf-header__nav" aria-label="Principal">
            <Link
              to="/"
              className={`pf-header__navlink${isHome ? ' is-active' : ''}`}
              aria-current={isHome ? 'page' : undefined}
            >
              Inicio
            </Link>
            <Link
              to="/repuestos"
              className={`pf-header__navlink${isCatalog ? ' is-active' : ''}`}
              aria-current={isCatalog ? 'page' : undefined}
            >
              Catálogo
            </Link>
          </nav>

          <div className="pf-header__actions">
            <button
              type="button"
              className="pf-iconbtn"
              aria-label="Buscar repuestos"
              onClick={() => setSearchOpen(true)}
            >
              <IconSearch />
            </button>
            <a
              className="pf-iconbtn"
              href={whatsappHref('Hola, quiero cotizar un repuesto.')}
              target={BRAND.phone ? '_blank' : undefined}
              rel={BRAND.phone ? 'noopener noreferrer' : undefined}
              aria-label="Cotizar por WhatsApp"
            >
              <IconWhatsApp />
            </a>
          </div>
        </div>
      </header>

      {searchOpen ? (
        <div
          className="pf-search"
          role="dialog"
          aria-modal="true"
          aria-label="Buscar repuestos"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSearchOpen(false)
          }}
        >
          <div className="pf-search__panel">
            <div className="pf-search__head">
              <p className="pf-search__title">Busca por pieza, código o marca</p>
              <button type="button" className="pf-search__close" aria-label="Cerrar buscador" onClick={() => setSearchOpen(false)}>
                <IconClose />
              </button>
            </div>
            <form className="pf-search__form" onSubmit={handleSearch}>
              <input
                ref={searchInput}
                className="pf-search__input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ej. filtro de aceite, BK-00001, Toyota…"
                aria-label="Término de búsqueda"
              />
              <button type="submit" className="pf-btn pf-btn--primary">Buscar</button>
            </form>
            <p className="pf-search__help">Si no sabes el código, escríbenos por WhatsApp y lo identificamos contigo.</p>
          </div>
        </div>
      ) : null}

      {menuOpen ? (
        <div
          className="pf-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMenuOpen(false)
          }}
        >
          <div className="pf-drawer__panel">
            <div className="pf-drawer__head">
              <img src="/brand/braksy-blanco-compact.png" alt="BRAKSY Repuestos" />
              <button type="button" className="pf-drawer__close" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)}>
                <IconClose />
              </button>
            </div>
            <div className="pf-drawer__body">
              <Link to="/" className="pf-drawer__link" onClick={() => setMenuOpen(false)}>
                Inicio <IconChevronRight />
              </Link>
              <Link to="/repuestos" className="pf-drawer__link" onClick={() => setMenuOpen(false)}>
                Catálogo <IconChevronRight />
              </Link>
            </div>
            <div className="pf-drawer__foot">
              <a
                className="pf-btn pf-btn--primary"
                href={whatsappHref('Hola, quiero cotizar un repuesto.')}
                target={BRAND.phone ? '_blank' : undefined}
                rel={BRAND.phone ? 'noopener noreferrer' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <IconWhatsApp /> Cotizar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
