import { useEffect } from 'react';
import { BRAND } from '../../app/brand';
import { useNotification } from '../../context/NotificationContext';

export default function ContactConfigurationGuard() {
  const {info}=useNotification();
  useEffect(()=>{
    const notify=()=>info('El contacto de BRAKSY está pendiente de configuración en este entorno.');
    const click=e=>{const a=e.target.closest?.('a');if(!a)return;const href=a.getAttribute('href')||'';
      if ((!BRAND.phone && href.startsWith('https://wa.me/'))||(!BRAND.email && href==='mailto:')||href==='#contacto-pendiente') {e.preventDefault();e.stopPropagation();notify();}
    };
    document.addEventListener('click',click,true);window.addEventListener('brasky:contact-unconfigured',notify);
    return()=>{document.removeEventListener('click',click,true);window.removeEventListener('brasky:contact-unconfigured',notify);};
  },[info]);
  return null;
}
