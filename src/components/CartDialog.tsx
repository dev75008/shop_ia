import type { MouseEvent } from 'react';
import { useModalDialog } from '../hooks/useModalDialog';
import { formatPrice } from '../lib/catalog';
import type { CartSummary, CatalogProduct } from '../types';
import { CloseIcon, MinusIcon, PlusIcon } from './Icons';
import { ProductArt } from './ProductArt';

interface CartDialogProps {
  open: boolean;
  summary: CartSummary;
  onClose: () => void;
  onSetQuantity: (product: CatalogProduct, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
}

function handleBackdropClick(event: MouseEvent<HTMLDialogElement>): void {
  if (event.target === event.currentTarget) {
    event.currentTarget.close();
  }
}

export function CartDialog({
  open,
  summary,
  onClose,
  onSetQuantity,
  onRemove,
  onCheckout,
}: CartDialogProps) {
  const dialogRef = useModalDialog(open);

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      aria-labelledby="cart-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="drawer__panel">
        <header className="drawer__header">
          <div>
            <p className="eyebrow">Votre sélection</p>
            <h2 id="cart-title">Votre panier</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fermer le panier"
            onClick={() => dialogRef.current?.close()}
          >
            <CloseIcon />
          </button>
        </header>

        {summary.lines.length === 0 ? (
          <div className="empty-cart">
            <p className="empty-cart__title">Votre panier est vide.</p>
            <p>Le tiroir à trouvailles, lui, ne l’est pas.</p>
            <button type="button" className="btn btn--outline" onClick={onClose}>
              Continuer la flânerie
            </button>
          </div>
        ) : (
          <>
            <ul className="cart-lines">
              {summary.lines.map(({ product, quantity, lineTotalCents }) => (
                <li className="cart-line" key={product.id}>
                  <div className="cart-line__thumb">
                    <ProductArt art={product.art} palette={product.palette} />
                  </div>
                  <div className="cart-line__body">
                    <h3>{product.name}</h3>
                    <p className="cart-line__unit">
                      {formatPrice(product.priceCents)} l’unité
                    </p>
                    <div
                      className="quantity"
                      role="group"
                      aria-label={`Quantité de ${product.name}`}
                    >
                      <button
                        type="button"
                        className="icon-button icon-button--small"
                        aria-label={`Diminuer la quantité de ${product.name}`}
                        onClick={() => onSetQuantity(product, quantity - 1)}
                      >
                        <MinusIcon />
                      </button>
                      <span className="quantity__value" aria-label={`Quantité actuelle : ${quantity}`}>
                        {quantity}
                      </span>
                      <button
                        type="button"
                        className="icon-button icon-button--small"
                        aria-label={`Augmenter la quantité de ${product.name}`}
                        onClick={() => onSetQuantity(product, quantity + 1)}
                        disabled={quantity >= product.stock}
                      >
                        <PlusIcon />
                      </button>
                    </div>
                  </div>
                  <div className="cart-line__side">
                    <p className="cart-line__total">{formatPrice(lineTotalCents)}</p>
                    <button
                      type="button"
                      className="link-button"
                      aria-label={`Retirer ${product.name} du panier`}
                      onClick={() => onRemove(product.id)}
                    >
                      Retirer
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="drawer__footer">
              <div className="cart-total">
                <span>Sous-total</span>
                <strong data-testid="cart-subtotal">{formatPrice(summary.subtotalCents)}</strong>
              </div>
              <p className="fine-print">
                Panier de démonstration — aucun paiement ne sera demandé.
              </p>
              <button type="button" className="btn btn--primary btn--full" onClick={onCheckout}>
                Passer au comptoir
              </button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
