import { CATEGORY_LABELS } from '../data/categories';
import { useModalDialog } from '../hooks/useModalDialog';
import { formatPrice } from '../lib/catalog';
import type { CatalogProduct } from '../types';
import type { MouseEvent } from 'react';
import { CloseIcon } from './Icons';
import { ProductArt } from './ProductArt';

interface ProductDialogProps {
  product: CatalogProduct | null;
  onClose: () => void;
  onAdd: (product: CatalogProduct) => void;
}

function handleBackdropClick(event: MouseEvent<HTMLDialogElement>): void {
  if (event.target === event.currentTarget) {
    event.currentTarget.close();
  }
}

export function ProductDialog({ product, onClose, onAdd }: ProductDialogProps) {
  const dialogRef = useModalDialog(product !== null);
  const titleId = product ? `product-dialog-title-${product.id}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--product"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      {product ? (
        <div className="modal__panel product-dialog">
          <button
            type="button"
            className="icon-button product-dialog__close"
            aria-label="Fermer l’aperçu"
            onClick={() => dialogRef.current?.close()}
          >
            <CloseIcon />
          </button>

          <div className="product-dialog__visual">
            <ProductArt
              art={product.art}
              palette={product.palette}
              label={`Illustration de ${product.name}`}
            />
          </div>

          <div className="product-dialog__content">
            <p className="eyebrow">
              {CATEGORY_LABELS[product.category]} · {product.badge}
            </p>
            <h2 id={titleId} className="product-dialog__title">
              {product.name}
            </h2>
            <p className="product-dialog__lede">{product.short}</p>
            <p>{product.description}</p>
            <ul className="detail-list">
              {product.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
            <div className="product-dialog__footer">
              <p className="price price--large">{formatPrice(product.priceCents)}</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  onAdd(product);
                  dialogRef.current?.close();
                }}
              >
                Ajouter {product.name} au panier
              </button>
            </div>
            <p className="fine-print">
              Produit fictif de démonstration. Les caractéristiques, le prix et le visuel servent
              uniquement à illustrer l’interface et ne constituent pas une offre de vente.
            </p>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
