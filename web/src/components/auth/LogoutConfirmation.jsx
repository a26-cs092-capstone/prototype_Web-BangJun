import { useEffect, useRef } from 'react'
import { LogOut } from 'lucide-react'

function LogoutConfirmation({ open, onCancel, onConfirm }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      dialog.querySelector('[data-logout-cancel]')?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog ref={dialogRef} className="logout-dialog" aria-labelledby="logout-dialog-title" aria-describedby="logout-dialog-description" onClose={onCancel}>
      <div className="logout-dialog-icon" aria-hidden="true"><LogOut size={20} /></div>
      <h2 id="logout-dialog-title">Keluar dari akun?</h2>
      <p id="logout-dialog-description">Anda akan kembali ke halaman Login.</p>
      <div className="logout-dialog-actions">
        <button type="button" className="btn-secondary" data-logout-cancel onClick={onCancel}>Batal</button>
        <button type="button" className="btn-primary" onClick={onConfirm}><LogOut size={16} /> Keluar</button>
      </div>
    </dialog>
  )
}

export default LogoutConfirmation
