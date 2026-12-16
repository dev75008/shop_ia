import { CATEGORY_LABELS } from '../data/categories';
import { formatPrice } from '../lib/catalog';
import type { CatalogProduct } from '../types';
import { ProductArt } from './ProductArt';

interface ProductCardProps {
  product: CatalogProduct;
  onPreview: (product: CatalogProduct) => void;
  onAdd: (product: CatalogProduct) => void;
}

export function ProductCard({ product, onPreview, onAdd }: ProductCardProps) {
  const titleId = `product-title-${product.id}`;

  return (
    <article
      className="product-card"
      aria-labelledby={titleId}
      style={{ borderTopColor: product.palette.accent }}
    >
      <div className="product-card__media">
        <button
          type="button"
          className="product-card__visual"
          onClick={() => onPreview(product)}
          aria-label={`Voir ${product.name} en détail`}
        >
          <ProductArt art={product.art} palette={product.palette} />
        </button>
        <span className="product-card__badge">{product.badge}</span>
      </div>

      <p className="product-card__meta">
        <span>{CATEGORY_LABELS[product.category]}</span>
        <span>{product.stock <= 3 ? `Plus que ${product.stock} en stock` : 'En stock'}</span>
      </p>

      <h3 id={titleId} className="product-card__title">
        {product.name}
      </h3>
      <p className="product-card__short">{product.short}</p>

      <footer className="product-card__footer">
        <p className="price">{formatPrice(product.priceCents)}</p>
        <button
          type="button"
          className="btn btn--primary btn--small"
          onClick={() => onAdd(product)}
          aria-label={`Ajouter ${product.name} au panier`}
        >
          Ajouter
        </button>
      </footer>
    </article>
  );
}
