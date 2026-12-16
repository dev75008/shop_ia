import type { MouseEvent } from 'react';
import { useModalDialog } from '../hooks/useModalDialog';
import { CloseIcon } from './Icons';

interface InfoDialogProps {
  open: boolean;
  onClose: () => void;
}

function handleBackdropClick(event: MouseEvent<HTMLDialogElement>): void {
  if (event.target === event.currentTarget) {
    event.currentTarget.close();
  }
}

export function InfoDialog({ open, onClose }: InfoDialogProps) {
  const dialogRef = useModalDialog(open);

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--info"
      aria-labelledby="info-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="modal__panel info-dialog">
        <header className="info-dialog__header">
          <div>
            <p className="eyebrow">Le tiroir pratique</p>
            <h2 id="info-title">Informations de démonstration</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fermer les informations"
            onClick={() => dialogRef.current?.close()}
          >
            <CloseIcon />
          </button>
        </header>

        <section>
          <h3>Mentions légales</h3>
          <p>
            Prototype non commercial édité par le compte GitHub <strong>dev75008</strong>. Aucune
            identité professionnelle, adresse, immatriculation ou TVA n’est fournie, car ce site
            n’exerce aucune activité de vente. Hébergement : GitHub Pages (GitHub, Inc.).
          </p>
        </section>

        <section>
          <h3>Confidentialité</h3>
          <p>
            Aucune donnée personnelle n’est collectée. Le panier de démonstration reste dans le
            stockage local de votre navigateur et n’est envoyé à personne. Aucun cookie publicitaire
            ni outil de mesure d’audience n’est utilisé.
          </p>
        </section>

        <section>
          <h3>Conditions de démonstration</h3>
          <p>
            Site fictif et non marchand. Les produits, prix et illustrations sont originaux et
            fictifs. Aucun paiement, aucune commande réelle, aucune livraison et aucune garantie
            commerciale. Aucun contenu Amazon n’est reproduit et ce prototype n’est pas affilié à
            Amazon.
          </p>
        </section>

        <p className="fine-print">
          Code source et signalement :{' '}
          <a href="https://github.com/dev75008/shop_ia" target="_blank" rel="noreferrer">
            github.com/dev75008/shop_ia
          </a>
        </p>
      </div>
    </dialog>
  );
}
