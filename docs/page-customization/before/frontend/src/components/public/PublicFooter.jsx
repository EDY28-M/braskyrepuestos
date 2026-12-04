import { Link } from 'react-router-dom'
import { BRAND } from '../../app/brand.js'
import { usePublicCategories } from '../../hooks/usePublicCategories'
import { getCatalogUrl } from '../../utils/slugUtils'
import {
  IconFacebook,
  IconInstagram,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWhatsApp,
  IconYoutube
} from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

const FALLBACK_CATEGORIES = ['Motor', 'Sistema de frenos', 'Suspensión', 'Transmisión', 'Sistema eléctrico']

function categoryName(category) {
  return category?.Name || category?.name || category?.Nombre || category?.nombre || ''
}

const year = new Date().getFullYear()

export default function PublicFooter() {
  const { categories = [] } = usePublicCategories()
  const names = categories.map(categoryName).filter(Boolean)
  const list = (names.length ? names : FALLBACK_CATEGORIES).slice(0, 6)

  return (
    <footer className="pf-footer">
      <div className="pf-container">
        <div className="pf-footer__top">
          <div className="pf-footer__brand">
            <Link to="/" aria-label="BRAKSY Repuestos, inicio">
              <img src="/brand/braksy-blanco.png" alt="BRAKSY Repuestos" />
            </Link>
            <p>
              Repuestos para transporte liviano y pesado. Coreanos, japoneses y chinos.
              Atención desde nuestro almacén en Ate, Lima, con despacho diario a todo el Perú.
            </p>
            <ul className="pf-footer__contact">
              <li><IconMapPin /> {BRAND.address || 'Ate, Lima · Referencia Puruchuco'}</li>
              <li><IconPhone /> {BRAND.phone ? <a href={`tel:+${BRAND.phone}`}>{BRAND.phone.replace(/^(51)(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4')}</a> : 'Escríbenos por WhatsApp'}</li>
              <li><IconMail /> {BRAND.email || 'Consulta disponibilidad por WhatsApp'}</li>
            </ul>
            <div className="pf-social" aria-label="Redes sociales">
              <a href="/#contacto" aria-label="Facebook"><IconFacebook /></a>
              <a href="/#contacto" aria-label="Instagram"><IconInstagram /></a>
              <a href="/#contacto" aria-label="YouTube"><IconYoutube /></a>
            </div>
          </div>

          <div>
            <p className="pf-footer__title">Sobre BRAKSY</p>
            <ul className="pf-footer__links">
              <li><a href="/#empresa">La empresa</a></li>
              <li><a href="/#envios">Envíos a provincias</a></li>
              <li><Link to="/repuestos">Catálogo</Link></li>
              <li><a href="/#contacto">Contacto</a></li>
              <li><a href="/#empresa">Nuestro almacén</a></li>
            </ul>
          </div>

          <div>
            <p className="pf-footer__title">Categorías</p>
            <ul className="pf-footer__links">
              {list.map((name) => (
                <li key={name}>
                  <Link to={getCatalogUrl({ categoryName: name })}>{name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="pf-footer__title">Ayuda al cliente</p>
            <ul className="pf-footer__links">
              <li><a href="/#envios">Envíos y entregas</a></li>
              <li><a href="/#envios">Agencias disponibles</a></li>
              <li><a href="/repuestos#faq">Preguntas frecuentes</a></li>
              <li><a href="/#contacto">Formas de pago</a></li>
              <li><a href="/#contacto">Libro de reclamaciones</a></li>
            </ul>
          </div>

          <div>
            <p className="pf-footer__title">Cotiza tu repuesto</p>
            <p className="pf-footer__note">
              Envíanos la marca, el modelo y el código de la pieza. Confirmamos disponibilidad y despacho.
            </p>
            <a
              className="pf-btn pf-btn--primary pf-btn--small pf-footer__cta"
              href={whatsappHref('Hola, quiero cotizar un repuesto.')}
              target={BRAND.phone ? '_blank' : undefined}
              rel={BRAND.phone ? 'noopener noreferrer' : undefined}
            >
              <IconWhatsApp /> Cotizar por WhatsApp
            </a>
          </div>
        </div>

        <div className="pf-footer__bottom">
          <div className="pf-pay" aria-label="Medios de pago">
            <img src="/Bancos/yape.png" alt="Yape" />
            <img src="/Bancos/plin.svg" alt="Plin" />
            <img src="/Bancos/BCP.png" alt="BCP" />
          </div>
          <p>BRAKSY Repuestos {year} © Todos los derechos reservados.</p>
          <p>Ate, Lima · Perú · Repuestos coreanos, japoneses y chinos.</p>
        </div>
      </div>
    </footer>
  )
}
