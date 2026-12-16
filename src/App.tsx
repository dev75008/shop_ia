import { useCallback, useMemo, useState } from 'react';
import { CartDialog } from './components/CartDialog';
import { CheckoutDialog } from './components/CheckoutDialog';
import { ConfirmationDialog, type DemoConfirmation } from './components/ConfirmationDialog';
import { ArrowRightIcon, ArrowUpRightIcon, BagIcon, SearchIcon } from './components/Icons';
import { InfoDialog } from './components/InfoDialog';
import { ProductArt } from './components/ProductArt';
import { ProductCard } from './components/ProductCard';
import { ProductDialog } from './components/ProductDialog';
import { catalog, products } from './data/catalog';
import { CATEGORIES } from './data/categories';
import { useCart } from './hooks/useCart';
import { filterAndSortProducts, formatPrice } from './lib/catalog';
import type { CatalogFilters, CatalogProduct, CategoryId, SortKey } from './types';

const INITIAL_FILTERS: CatalogFilters = {
  query: '',
  category: 'tous',
  sort: 'selection',
};

const SORT_LABELS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: 'selection', label: 'Sélection' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
  { value: 'name-asc', label: 'Nom (A–Z)' },
];

function createDemoReference(): string {
  const values = new Uint32Array(1);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(values);
  } else {
    values[0] = Math.floor(Math.random() * 1_000_000);
  }
  return `RR-DEMO-${String((values[0] ?? 0) % 1_000_000).padStart(6, '0')}`;
}

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count > 1 ? plural : singular}`;
}

export function App() {
  const [filters, setFilters] = useState<CatalogFilters>(INITIAL_FILTERS);
  const [liveMessage, setLiveMessage] = useState('');
  const [previewProduct, setPreviewProduct] = useState<CatalogProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<DemoConfirmation | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  const announce = useCallback((message: string): void => {
    setLiveMessage(message);
  }, []);

  const cart = useCart({ products, onAnnounce: announce });

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters),
    [filters],
  );

  const isFiltered =
    filters.query.trim() !== '' || filters.category !== 'tous' || filters.sort !== 'selection';

  const heroProducts = useMemo(
    () =>
      ['gradin-lueur', 'sablier-demi-tour', 'parapluie-crachin']
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is CatalogProduct => product !== undefined),
    [],
  );

  const cartLabel = `Panier, ${pluralize(cart.summary.itemCount, 'article', 'articles')}`;
  const resultLabel = pluralize(filteredProducts.length, 'trouvaille', 'trouvailles');

  const chooseIndexCategory = (category: CategoryId): void => {
    setFilters((current) => ({ ...current, category }));
  };

  const resetFilters = (): void => {
    setFilters(INITIAL_FILTERS);
    announce('Filtres réinitialisés.');
  };

  const openCheckout = (): void => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const confirmDemoOrder = (): void => {
    if (cart.summary.lines.length === 0) return;
    const snapshot = {
      reference: createDemoReference(),
      itemCount: cart.summary.itemCount,
      subtotalCents: cart.summary.subtotalCents,
    };
    cart.clear();
    setCheckoutOpen(false);
    setConfirmation(snapshot);
    announce('Simulation de commande enregistrée. Aucun paiement réel.');
  };

  return (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>

      <header className="site-header" id="haut">
        <div className="announcement">
          <p>
            Démonstration — boutique fictive. Aucun paiement, aucune livraison.
            <span className="announcement__extra"> Chaque article reste sous 10 €.</span>
          </p>
        </div>

        <div className="site-header__inner">
          <a className="wordmark" href="#haut">
            <span className="wordmark__name">
              Ritournelle <em>&amp;</em> Rivet
            </span>
            <span className="wordmark__tagline">L’utile, en ritournelle.</span>
          </a>

          <nav className="site-nav" aria-label="Navigation principale">
            <a href="#presentoir">Le présentoir</a>
            <a href="#gestes">Les gestes</a>
            <a href="#fabrique">La fabrique</a>
            <a href="#comptoir">Le comptoir</a>
          </nav>

          <button
            type="button"
            className="cart-button"
            onClick={() => setCartOpen(true)}
          >
            <BagIcon />
            <span aria-hidden="true">Panier</span>
            <span className="visually-hidden">{cartLabel}</span>
            <span className="cart-button__count" aria-hidden="true">
              {cart.summary.itemCount}
            </span>
          </button>
        </div>
      </header>

      <main id="contenu" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow">Petits objets · Grands gestes</p>
            <h1 id="hero-title">
              L’utile,{' '}
              <br />
              <em>en ritournelle.</em>
            </h1>
            <p className="hero__lede">
              De petits objets utiles, à moins de 10 €, pour les gestes qui reviennent.
            </p>
            <p className="hero__note">
              Douze trouvailles originales imaginées pour la démonstration. Pas de copie, pas de
              promesse en l’air : juste des idées justes, à petits prix.
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="#presentoir">
                Ouvrir le présentoir
                <ArrowRightIcon />
              </a>
              <a className="text-link" href="#gestes">
                Choisir par geste
                <ArrowUpRightIcon />
              </a>
            </div>
          </div>

          <div className="hero__collage" aria-hidden="true">
            <span className="hero__amp">&amp;</span>
            {heroProducts.map((product, index) => (
              <div className={`hero-card hero-card--${index + 1}`} key={product.id}>
                <ProductArt art={product.art} palette={product.palette} />
                <span className="hero-card__label">{product.name}</span>
                <span className="hero-card__price">{formatPrice(product.priceCents)}</span>
              </div>
            ))}
            <div className="hero__stamp">
              <span>Tout à</span>
              <strong>moins de 10&nbsp;€</strong>
              <span>sans exception</span>
            </div>
          </div>
        </section>

        <ul className="proof-strip" aria-label="Les repères de la maison">
          <li>
            <strong>Moins de 10 €</strong>
            <span>Chaque prix affiché reste sous la barre.</span>
          </li>
          <li>
            <strong>12 trouvailles</strong>
            <span>Un catalogue original, pas une copie de marketplace.</span>
          </li>
          <li>
            <strong>0 paiement réel</strong>
            <span>Une démonstration sans commande ni livraison.</span>
          </li>
        </ul>

        <section className="section gestures" id="gestes" aria-labelledby="gestes-title">
          <div className="section-heading">
            <span className="section-number" aria-hidden="true">
              01
            </span>
            <div>
              <p className="eyebrow">Le sommaire des gestes</p>
              <h2 id="gestes-title">Cinq rayons, douze refrains.</h2>
            </div>
          </div>

          <div className="gesture-list">
            {CATEGORIES.map((category) => {
              const count = products.filter((product) => product.category === category.id).length;
              return (
                <a
                  key={category.id}
                  className="gesture-row"
                  href="#presentoir"
                  onClick={() => chooseIndexCategory(category.id)}
                >
                  <span className="gesture-row__num">{category.index}</span>
                  <span className="gesture-row__name">{category.label}</span>
                  <span className="gesture-row__blurb">{category.blurb}</span>
                  <span className="gesture-row__count">
                    {pluralize(count, 'objet', 'objets')}
                  </span>
                  <ArrowUpRightIcon />
                </a>
              );
            })}
          </div>
        </section>

        <section className="section catalog" id="presentoir" aria-labelledby="catalog-title">
          <div className="section-heading">
            <span className="section-number" aria-hidden="true">
              02
            </span>
            <div>
              <p className="eyebrow">Le présentoir</p>
              <h2 id="catalog-title">Douze trouvailles, pas une de plus.</h2>
              <p className="section-intro">
                Des objets simples, dessinés à la main pour cette démonstration. Ouvrez une fiche
                pour voir le détail, ou glissez directement votre coup de cœur dans le panier.
              </p>
            </div>
          </div>

          <div className="catalog-toolbar">
            <div className="field field--search">
              <label htmlFor="catalog-search">Rechercher un objet</label>
              <div className="search-control">
                <SearchIcon />
                <input
                  id="catalog-search"
                  type="search"
                  value={filters.query}
                  onChange={(event) => {
                    const query = event.target.value;
                    setFilters((current) => ({ ...current, query }));
                  }}
                  placeholder="Ex. bougie, câble, pluie…"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
            </div>

            <div className="field field--sort">
              <label htmlFor="catalog-sort">Trier par</label>
              <select
                id="catalog-sort"
                value={filters.sort}
                onChange={(event) => {
                  const sort = event.target.value as SortKey;
                  setFilters((current) => ({ ...current, sort }));
                }}
              >
                {SORT_LABELS.map((option) => (
                  <option value={option.value} key={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="catalog-filters">
            <div className="filter-group" role="group" aria-labelledby="filter-rayons">
              <span className="eyebrow" id="filter-rayons">
                Rayons
              </span>
              <div className="filter-pills">
                <button
                  type="button"
                  className="filter-pill"
                  aria-pressed={filters.category === 'tous'}
                  onClick={() => setFilters((current) => ({ ...current, category: 'tous' }))}
                >
                  Tous les rayons
                </button>
                {CATEGORIES.map((category) => (
                  <button
                    type="button"
                    className="filter-pill"
                    aria-pressed={filters.category === category.id}
                    key={category.id}
                    onClick={() =>
                      setFilters((current) => ({ ...current, category: category.id }))
                    }
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="catalog-count-row">
              <p className="catalog-count" aria-live="polite" data-testid="catalog-count">
                {resultLabel}
              </p>
              {isFiltered ? (
                <button type="button" className="link-button" onClick={resetFilters}>
                  Réinitialiser les filtres
                </button>
              ) : null}
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPreview={setPreviewProduct}
                  onAdd={cart.add}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <p className="eyebrow">Rien dans ce rayon</p>
              <h3>Aucun objet ne porte ce nom.</h3>
              <p>Essayez un mot plus simple ou flânez dans les rayons.</p>
              <button type="button" className="btn btn--outline" onClick={resetFilters}>
                Montrer les douze objets
              </button>
            </div>
          )}
        </section>

        <section className="section ritual" aria-labelledby="ritual-title">
          <div className="section-heading">
            <span className="section-number" aria-hidden="true">
              03
            </span>
            <div>
              <p className="eyebrow">Le mode d’emploi</p>
              <h2 id="ritual-title">Un petit objet, trois gestes.</h2>
              <p className="section-intro">
                Pas de promesse magique. On repère un besoin précis, on choisit l’objet qui
                l’accompagne, puis on lui donne sa place dans la journée.
              </p>
            </div>
          </div>

          <ol className="ritual-list">
            <li>
              <span className="ritual-list__num">01</span>
              <h3>Repérer le geste</h3>
              <p>
                Un câble qui traîne, une lumière à poser, un sac à alléger. Le besoin est simple,
                l’objet doit l’être aussi.
              </p>
              <a href="#presentoir" onClick={() => chooseIndexCategory('bureau')}>
                Voir le rayon Bureau
                <ArrowRightIcon />
              </a>
            </li>
            <li>
              <span className="ritual-list__num">02</span>
              <h3>Vérifier le prix</h3>
              <p>
                Chaque article est affiché à moins de 10 €. Le prix est fictif ici, mais la règle
                tient pour toute la sélection.
              </p>
              <a href="#fabrique">
                Lire la fabrique du choix
                <ArrowRightIcon />
              </a>
            </li>
            <li>
              <span className="ritual-list__num">03</span>
              <h3>Essayer le panier</h3>
              <p>
                Ajoutez, ajustez, vérifiez le sous-total. Le parcours de commande est une
                simulation : rien ne sera débité, rien ne sera expédié.
              </p>
              <a href="#presentoir">
                Ouvrir le présentoir
                <ArrowRightIcon />
              </a>
            </li>
          </ol>
        </section>

        <section className="manifesto" id="fabrique" aria-labelledby="fabrique-title">
          <div className="manifesto__title">
            <p className="eyebrow">La fabrique du choix</p>
            <h2 id="fabrique-title">Trois règles, tenues jusqu’au bout.</h2>
          </div>
          <div className="manifesto__rules">
            <p>
              <strong>Moins de 10 €.</strong> Chaque prix affiché reste sous la barre, sans faux
              prix barré ni compte à rebours.
            </p>
            <p>
              <strong>Utile d’abord.</strong> Un objet entre dans cette démonstration seulement si
              son usage se comprend en une phrase.
            </p>
            <p>
              <strong>Original, point final.</strong> Les noms, textes et illustrations sont créés
              pour ce prototype. Aucun classement, avis ou visuel Amazon n’est reproduit.
            </p>
          </div>
          <blockquote>
            « On achète moins, mais on choisit mieux. »
            <cite>— Ritournelle &amp; Rivet</cite>
          </blockquote>
        </section>

        <section className="section faq" id="comptoir" aria-labelledby="faq-title">
          <div className="section-heading">
            <span className="section-number" aria-hidden="true">
              04
            </span>
            <div>
              <p className="eyebrow">Le comptoir</p>
              <h2 id="faq-title">Les questions qu’on se pose.</h2>
            </div>
          </div>

          <div className="faq-list">
            <details>
              <summary>Est-ce une vraie boutique ?</summary>
              <p>
                Non. C’est une vitrine de démonstration. Aucune commande réelle n’est prise, aucun
                paiement n’est demandé et aucun article n’est livré.
              </p>
            </details>
            <details>
              <summary>Les prix sont-ils réels ?</summary>
              <p>
                Non. Les prix sont fictifs et servent uniquement à montrer l’interface. Ils restent
                tous strictement inférieurs à 10 €.
              </p>
            </details>
            <details>
              <summary>D’où viennent les produits ?</summary>
              <p>
                Ce sont douze concepts originaux imaginés pour la démonstration. Les visuels sont
                des illustrations vectorielles créées pour ce site ; aucun contenu Amazon n’est
                copié ou importé.
              </p>
            </details>
            <details>
              <summary>Que devient mon panier ?</summary>
              <p>
                Il reste dans le stockage local de votre navigateur pour survivre à un rechargement.
                Aucune donnée n’est envoyée à un serveur et aucun cookie publicitaire n’est utilisé.
              </p>
            </details>
            <details>
              <summary>Puis-je payer ou commander ?</summary>
              <p>
                Non. Le bouton « Passer au comptoir » ouvre une simulation puis vide le panier. Une
                vraie boutique demanderait un hébergement adapté, un paiement sécurisé et des
                mentions légales complètes.
              </p>
            </details>
            <details>
              <summary>Puis-je réutiliser le catalogue ?</summary>
              <p>
                Le code est publié dans le dépôt GitHub du projet. Pour un catalogue réel, utilisez
                uniquement des données et visuels que vous avez le droit d’exploiter.
              </p>
            </details>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer__top">
          <a className="footer-wordmark" href="#haut">
            Ritournelle <em>&amp;</em> Rivet
          </a>
          <p>L’utile, en ritournelle.</p>
        </div>

        <div className="site-footer__grid">
          <div>
            <p className="eyebrow">Le tiroir pratique</p>
            <p>
              Chaque article reste sous 10 €. Ici, tout est fictif : aucune commande, aucun
              paiement, aucune livraison.
            </p>
          </div>
          <div>
            <p className="eyebrow">La démonstration</p>
            <button type="button" className="footer-link" onClick={() => setInfoOpen(true)}>
              Informations de démonstration
            </button>
            <a
              className="footer-link"
              href="https://github.com/dev75008/shop_ia"
              target="_blank"
              rel="noreferrer"
            >
              Code source sur GitHub
            </a>
          </div>
          <div>
            <p className="eyebrow">Édition</p>
            <p>
              {catalog.products.length} trouvailles originales.
              <br />
              Aucun contenu Amazon reproduit.
            </p>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>© 2026 Ritournelle &amp; Rivet — démonstration non commerciale.</p>
          <p>Site statique hébergé sur GitHub Pages.</p>
        </div>
      </footer>

      <p
        className="visually-hidden"
        role="status"
        aria-live="polite"
        data-testid="live-status"
      >
        {liveMessage}
      </p>

      <ProductDialog
        product={previewProduct}
        onClose={() => setPreviewProduct(null)}
        onAdd={cart.add}
      />

      <CartDialog
        open={cartOpen}
        summary={cart.summary}
        onClose={() => setCartOpen(false)}
        onSetQuantity={cart.setQuantity}
        onRemove={cart.remove}
        onCheckout={openCheckout}
      />

      <CheckoutDialog
        open={checkoutOpen}
        summary={cart.summary}
        onClose={() => setCheckoutOpen(false)}
        onConfirm={confirmDemoOrder}
      />

      <ConfirmationDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />

      <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />
    </>
  );
}

export default App;
