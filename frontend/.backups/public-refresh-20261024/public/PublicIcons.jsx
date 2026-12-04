import React from 'react'

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  focusable: 'false'
}

function Svg({ children, className, size = 24, ...props }) {
  return (
    <svg {...base} width={size} height={size} className={className} {...props}>
      {children}
    </svg>
  )
}

export function IconSearch(props) {
  return <Svg {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></Svg>
}

export function IconMenu(props) {
  return <Svg {...props}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>
}

export function IconClose(props) {
  return <Svg {...props}><path d="m6 6 12 12M18 6 6 18" /></Svg>
}

export function IconArrowRight(props) {
  return <Svg {...props}><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></Svg>
}

export function IconArrowLeft(props) {
  return <Svg {...props}><path d="M20 12H5" /><path d="m11 6-6 6 6 6" /></Svg>
}

export function IconArrowUpRight(props) {
  return <Svg {...props}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></Svg>
}

export function IconChevronDown(props) {
  return <Svg {...props}><path d="m5 8 7 7 7-7" /></Svg>
}

export function IconChevronRight(props) {
  return <Svg {...props}><path d="m9 5 7 7-7 7" /></Svg>
}

export function IconChevronLeft(props) {
  return <Svg {...props}><path d="m15 5-7 7 7 7" /></Svg>
}

export function IconWhatsApp({ size = 24, className, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.48.7.3 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.42a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26C2.17 6.46 6.6 2.02 12.05 2.02c2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.43 9.89-9.88 9.89m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.17-1.23-6.15-3.48-8.4Z" />
    </svg>
  )
}

export function IconTruck(props) {
  return <Svg {...props}><path d="M3 16V7h10v9M13 10h4l4 4v2h-8" /><circle cx="6.5" cy="18" r="1.6" /><circle cx="17.5" cy="18" r="1.6" /></Svg>
}

export function IconBox(props) {
  return <Svg {...props}><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></Svg>
}

export function IconShield(props) {
  return <Svg {...props}><path d="M12 3 20 6v5.5c0 4.4-3.1 7.3-8 9.5-4.9-2.2-8-5.1-8-9.5V6l8-3Z" /><path d="m8.5 12 2.3 2.3 4.7-4.6" /></Svg>
}

export function IconChat(props) {
  return <Svg {...props}><path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8 9.5h8M8 12.5h5" /></Svg>
}

export function IconWarehouse(props) {
  return <Svg {...props}><path d="M3 10 12 4l9 6v10H3V10Z" /><path d="M7 20v-6h10v6M9 14h6" /></Svg>
}

export function IconPhone(props) {
  return <Svg {...props}><path d="M5 4h3l2 5-2 1.5a12 12 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></Svg>
}

export function IconMail(props) {
  return <Svg {...props}><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="m4 6 8 6 8-6" /></Svg>
}

export function IconMapPin(props) {
  return <Svg {...props}><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" /><circle cx="12" cy="10" r="2.4" /></Svg>
}

export function IconCheck(props) {
  return <Svg {...props}><path d="m5 12 4.5 4.5L19 7" /></Svg>
}

export function IconPlus(props) {
  return <Svg {...props}><path d="M12 5v14M5 12h14" /></Svg>
}

export function IconMinus(props) {
  return <Svg {...props}><path d="M5 12h14" /></Svg>
}

export function IconFilter(props) {
  return <Svg {...props}><path d="M4 6h16M7 12h10M10 18h4" /></Svg>
}

export function IconSort(props) {
  return <Svg {...props}><path d="M8 5v14M5 8l3-3 3 3M16 19V5M13 16l3 3 3-3" /></Svg>
}

export function IconGear(props) {
  return <Svg {...props}><circle cx="12" cy="12" r="3.2" /><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" /></Svg>
}

export function IconRoute(props) {
  return <Svg {...props}><circle cx="5" cy="18" r="2" /><circle cx="19" cy="6" r="2" /><path d="M7 18h5a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3" /></Svg>
}

export function IconPayment(props) {
  return <Svg {...props}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h3" /></Svg>
}

export function IconInstagram(props) {
  return <Svg {...props}><rect x="4" y="4" width="16" height="16" rx="4" /><circle cx="12" cy="12" r="3.5" /><circle cx="17" cy="7" r=".8" fill="currentColor" stroke="none" /></Svg>
}

export function IconFacebook(props) {
  return <Svg {...props}><path d="M14 8h2V5h-2c-2 0-3 1.3-3 3v2H9v3h2v7h3v-7h2.4l.6-3H14V8Z" /></Svg>
}

export function IconYoutube(props) {
  return <Svg {...props}><rect x="3" y="6" width="18" height="12" rx="3" /><path d="m10 9 5 3-5 3V9Z" /></Svg>
}

export function IconSeal(props) {
  return <Svg {...props}><path d="m12 3 2.1 2.1 3-.5.8 2.9 2.6 1.5-1.2 2.8L21 15l-2.6 1.5-.8 2.9-3-.5L12 21l-2.1-2.1-3 .5-.8-2.9L3.5 15l1.2-2.8L3 9l2.6-1.5.8-2.9 3 .5L12 3Z" /><path d="m8.8 12 2.2 2.2 4.2-4.3" /></Svg>
}

export function IconPart(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.7 6.7l1.4 1.4M15.9 15.9l1.4 1.4M17.3 6.7l-1.4 1.4M8.1 15.9l-1.4 1.4" />
    </Svg>
  )
}

export default {
  IconSearch, IconMenu, IconClose, IconArrowRight, IconArrowLeft, IconArrowUpRight,
  IconChevronDown, IconChevronRight, IconChevronLeft, IconWhatsApp, IconTruck, IconBox,
  IconShield, IconChat, IconWarehouse, IconPhone, IconMail, IconMapPin, IconCheck,
  IconPlus, IconMinus, IconFilter, IconSort, IconGear, IconRoute, IconPayment,
  IconInstagram, IconFacebook, IconYoutube, IconSeal, IconPart
}
