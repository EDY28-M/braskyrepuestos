import { useEffect, useRef, useState } from 'react'
import { Check, LoaderCircle, Mail, Send } from 'lucide-react'
import { contactService } from '../../services/contactService'

export default function QuickContactForm() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const successRef = useRef(null)
  const inFlight = useRef(false)
  useEffect(() => { if (result) successRef.current?.focus({ preventScroll: true }) }, [result])

  async function submit(event) {
    event.preventDefault()
    if (inFlight.current) return
    if (message.trim().length < 5) { setError('Cuéntanos un poco más: escribe al menos 5 caracteres.'); return }
    inFlight.current = true
    setSending(true)
    setError('')
    try {
      const response = await contactService.sendContact({ email: email.trim(), message: message.trim(), subject: 'Consulta desde Inicio de BRAKSY' })
      setResult(response)
      setMessage('')
    } catch (error) {
      setError(error?.response?.status === 429 ? 'Ya recibimos varias consultas. Espera un minuto antes de volver a enviar.' : error?.response?.data?.message || 'No pudimos enviar tu consulta. Conservamos tu mensaje para que lo intentes de nuevo.')
    } finally { inFlight.current = false; setSending(false) }
  }

  return <div className="pf-quick-contact" aria-labelledby="pf-write-title">
    <div className="pf-quick-contact__intro"><Mail size={25} aria-hidden="true" /><h3 id="pf-write-title">Escríbenos.<br />Estamos para ayudarte.</h3><p>¿Buscas una pieza o quieres conocer más sobre BRAKSY? Déjanos una consulta breve y te responderemos por correo o WhatsApp a la brevedad.</p></div>
    <div className="pf-quick-contact__panel">
      {result ? <div className="pf-mail-success" ref={successRef} tabIndex={-1} role="status">
        <div className="pf-mail-success__visual" aria-hidden="true"><span className="pf-mail-success__plane"><Send size={30} /></span><span className="pf-mail-success__check"><Check size={27} /></span></div>
        <h4>{result.deliveryStatus === 'queued' ? 'Consulta recibida' : 'Mensaje enviado'}</h4>
        <p>{result.deliveryStatus === 'queued' ? 'Tu consulta quedó guardada. El aviso al equipo está pendiente de entrega por correo.' : 'Tu consulta ya está con el equipo de BRAKSY. Te responderemos a tu correo.'}</p>
        <span className="pf-mail-success__email">{email}</span>
        <button className="pf-quick-contact__again" type="button" onClick={() => { setResult(null); setError('') }}>Enviar otra consulta</button>
      </div> : <form className="pf-quick-contact__form" onSubmit={submit} aria-busy={sending}>
        <div className="pf-quick-contact__field"><label htmlFor="quick-contact-email">Tu correo electrónico</label><input id="quick-contact-email" name="email" type="email" autoComplete="email" placeholder="tu@correo.com" value={email} onChange={event => setEmail(event.target.value)} required maxLength={180} disabled={sending} /></div>
        <div className="pf-quick-contact__field"><label htmlFor="quick-contact-message">Mensaje</label><textarea id="quick-contact-message" name="message" rows={3} placeholder="Cuéntanos qué repuesto necesitas o en qué podemos ayudarte…" value={message} onChange={event => setMessage(event.target.value)} minLength={5} maxLength={600} required disabled={sending} aria-describedby={error ? 'quick-contact-error' : 'quick-contact-hint'} /><span id="quick-contact-hint" className="pf-quick-contact__count">{message.length}/600</span></div>
        {error && <p id="quick-contact-error" className="pf-quick-contact__error" role="alert">{error}</p>}
        <div className="pf-quick-contact__submit"><span>Usaremos tu correo para responder esta consulta.</span><button className="pf-btn pf-btn--primary" type="submit" disabled={sending}>{sending ? <LoaderCircle size={17} className="pf-mail-spinner" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}{sending ? 'Enviando…' : 'Enviar mensaje'}</button></div>
      </form>}
    </div>
  </div>
}
