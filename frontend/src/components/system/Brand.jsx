export default function Brand({ compact = false }) {
  return <span className={`brasky-brand ${compact ? 'is-compact' : ''}`}><span className="brasky-logo-plate"><img src="/brand/braksy-original.png" alt="BRAKSY Repuestos" width="1448" height="1086" /></span></span>;
}
