import type { MouseEvent } from 'react';
import { useModalDialog } from '../hooks/useModalDialog';
import { formatPrice } from '../lib/catalog';
import type { CartSummary } from '../types';
import { CloseIcon } from './Icons';

interface CheckoutDialogProps {
  open: boolean;
  summary: CartSummary;
  onClose: () => void;
  onConfirm: () => void;
}

function handleBackdropClick(event: MouseEvent<HTMLDialogElement>): void {
  if (event.target === event.currentTarget) {
    event.currentTarget.close();
  }
}

export function CheckoutDialog({ open, summary, onClose, onConfirm }: CheckoutDialogProps) {
  const dialogRef = useModalDialog(open);

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--checkout"
      aria-labelledby="checkout-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="modal__panel checkout">
        <header className="checkout__header">
          <div>
            <p className="eyebrow">Dernière vérification</p>
            <h2 id="checkout-title">Le comptoir — simulation</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fermer le comptoir"
            onClick={() => dialogRef.current?.close()}
          >
            <CloseIcon />
          </button>
        </header>

        <p className="checkout__notice">
          Aucun paiement ne sera demandé. Aucune commande réelle ne sera transmise et aucune donnée
          personnelle n’est collectée.
        </p>

        <ul className="checkout-lines">
          {summary.lines.map(({ product, quantity, lineTotalCents }) => (
            <li key={product.id}>
              <span>
                {product.name} <small>× {quantity}</small>
              </span>
              <strong>{formatPrice(lineTotalCents)}</strong>
            </li>
          ))}
        </ul>

        <div className="cart-total">
          <span>Total de la simulation</span>
          <strong>{formatPrice(summary.subtotalCents)}</strong>
        </div>

        <div className="checkout__actions">
          <button type="button" className="btn btn--outline" onClick={() => dialogRef.current?.close()}>
            Retour au panier
          </button>
          <button type="button" className="btn btn--primary" onClick={onConfirm}>
            Confirmer la simulation
          </button>
        </div>
      </div>
    </dialog>
  );
}
