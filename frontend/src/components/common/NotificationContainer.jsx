import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

export default function NotificationContainer() {
  const {notifications,removeNotification}=useNotification();
  return <div className="toast-stack" aria-live="polite" aria-relevant="additions removals">{notifications.map(n=><div key={n.id} className={`brasky-toast ${n.type}`} role={n.type==='error'?'alert':'status'}>{n.type==='success'?<CheckCircle2 size={19}/>:n.type==='error'||n.type==='warning'?<AlertCircle size={19}/>:<Info size={19}/>}<p>{n.message}</p><button className="icon-button" aria-label="Cerrar notificación" onClick={()=>removeNotification(n.id)}><X size={15}/></button></div>)}</div>;
}
