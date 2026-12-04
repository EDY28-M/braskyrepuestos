import { AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog-legacy.jsx';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title='Confirmar acción', message, confirmText='Confirmar', cancelText='Cancelar', variant='danger' }) {
  return <Dialog open={isOpen} onOpenChange={open=>{if(!open)onClose();}}><DialogContent className="confirm-content" hideClose><div className="confirm-icon"><AlertTriangle size={22} /></div><DialogTitle className="confirm-title">{title}</DialogTitle><DialogDescription className="confirm-description">{message}</DialogDescription><div className="confirm-actions"><button className="sys-button secondary" onClick={onClose}>{cancelText}</button><button className={`sys-button ${variant==='danger'?'danger':''}`} onClick={()=>{onConfirm();onClose();}}>{confirmText}</button></div></DialogContent></Dialog>;
}
