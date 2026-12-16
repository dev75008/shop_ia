import type { MouseEvent } from 'react';
import { useModalDialog } from '../hooks/useModalDialog';
import { formatPrice } from '../lib/catalog';

export interface DemoConfirmation {
  reference: string;
  itemCount: number;
  subtotalCents: number;
}

interface ConfirmationDialogProps {
  confirmation: DemoConfirmation | null;
  onClose: () => void;
}

function handleBackdropClick(event: MouseEvent<HTMLDialogElement>): void {
  if (event.target === event.currentTarget) {
    event.currentTarget.close();
  }
}

export function ConfirmationDialog({ confirmation, onClose }: ConfirmationDialogProps) {
  const dialogRef = useModalDialog(confirmation !== null);

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--confirmation"
      aria-labelledby="confirmation-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      {confirmation ? (
        <div className="modal__panel confirmation">
          <div className="confirmation__seal" aria-hidden="true">
            R&R
          </div>
          <p className="eyebrow">Démonstration terminée</p>
          <h2 id="confirmation-title">Simulation enregistrée</h2>
          <p className="confirmation__reference">{confirmation.reference}</p>
          <p>
            Aucune commande réelle n’a été passée. Aucun paiement n’a été prélevé et aucun article
            ne sera livré.
          </p>
          <dl className="confirmation__recap">
            <div>
              <dt>Articles simulés</dt>
              <dd>{confirmation.itemCount}</dd>
            </div>
            <div>
              <dt>Total fictif</dt>
              <dd>{formatPrice(confirmation.subtotalCents)}</dd>
            </div>
          </dl>
          <p className="fine-print">
            Le panier a été vidé. Aucune information n’a quitté votre navigateur.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--full"
            aria-label="Fermer la confirmation"
            onClick={() => dialogRef.current?.close()}
          >
            Fermer
          </button>
        </div>
      ) : null}
    </dialog>
  );
}
