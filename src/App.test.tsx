import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

function normalizeCurrency(value: string | null | undefined): string {
  return (value ?? '').replace(/[\u00a0\u202f]/g, ' ');
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Ritournelle & Rivet', () => {
  it('affiche la marque, l’avertissement de démonstration et les 12 produits', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /L.utile, en ritournelle/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Démonstration — boutique fictive/i)).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /Rechercher un objet/i })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(12);
    expect(screen.getByRole('heading', { level: 3, name: 'Gradin Lueur' })).toBeInTheDocument();
  });

  it('recherche sans tenir compte des accents et affiche un état vide', async () => {
    const user = userEvent.setup();
    render(<App />);
    const search = screen.getByRole('searchbox', { name: /Rechercher un objet/i });

    await user.type(search, 'plio');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 3, name: 'Chevalet Plio' })).toBeInTheDocument();
    expect(screen.getByText(/1 trouvaille/i)).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'objet introuvable');
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(screen.getByText(/Aucun objet ne porte ce nom/i)).toBeInTheDocument();

    await user.clear(search);
    expect(screen.getAllByRole('article')).toHaveLength(12);
  });

  it('filtre par rayon et réinitialise les filtres', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Cuisine' }));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getByRole('heading', { level: 3, name: 'Hachoir Berceau' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Gradin Lueur' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tous les rayons' }));
    expect(screen.getAllByRole('article')).toHaveLength(12);
  });

  it('ajoute au panier, fusionne les quantités et persiste après remontage', async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Ajouter Gradin Lueur au panier' }));
    await user.click(screen.getByRole('button', { name: 'Ajouter Gradin Lueur au panier' }));

    expect(screen.getByRole('button', { name: 'Panier, 2 articles' })).toBeInTheDocument();
    expect(screen.getByTestId('live-status')).toHaveTextContent('Gradin Lueur ajouté au panier.');

    view.unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Panier, 2 articles' })).toBeInTheDocument();
  });

  it('gère les quantités dans le panier et calcule le sous-total', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Ajouter Gradin Lueur au panier' }));
    await user.click(screen.getByRole('button', { name: 'Panier, 1 article' }));
    const dialog = screen.getByRole('dialog', { name: 'Votre panier' });

    expect(within(dialog).getByText('Gradin Lueur')).toBeInTheDocument();
    expect(normalizeCurrency(within(dialog).getByTestId('cart-subtotal').textContent)).toBe(
      '8,90 €',
    );

    await user.click(
      within(dialog).getByRole('button', { name: 'Augmenter la quantité de Gradin Lueur' }),
    );
    expect(normalizeCurrency(within(dialog).getByTestId('cart-subtotal').textContent)).toBe(
      '17,80 €',
    );

    await user.click(
      within(dialog).getByRole('button', { name: 'Retirer Gradin Lueur du panier' }),
    );
    expect(within(dialog).getByText(/Votre panier est vide/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Panier, 0 article' })).toBeInTheDocument();
  });

  it('ouvre l’aperçu produit et ajoute l’article depuis la fiche', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Voir Gradin Lueur en détail' }));
    const dialog = screen.getByRole('dialog', { name: /Gradin Lueur/ });
    expect(within(dialog).getByText(/bougeoir pliable/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Pour trois bougies chauffe-plat/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Ajouter Gradin Lueur au panier' }));
    expect(screen.getByRole('button', { name: 'Panier, 1 article' })).toBeInTheDocument();
  });

  it('simule la commande, vide le panier et confirme sans paiement réel', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Ajouter Gradin Lueur au panier' }));
    await user.click(screen.getByRole('button', { name: 'Panier, 1 article' }));
    let dialog = screen.getByRole('dialog', { name: 'Votre panier' });
    await user.click(within(dialog).getByRole('button', { name: 'Passer au comptoir' }));

    dialog = screen.getByRole('dialog', { name: 'Le comptoir — simulation' });
    expect(within(dialog).getByText(/Aucun paiement ne sera demandé/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Confirmer la simulation' }));

    dialog = screen.getByRole('dialog', { name: 'Simulation enregistrée' });
    expect(within(dialog).getByText(/Aucune commande réelle n.a été passée/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/RR-DEMO-/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Panier, 0 article' })).toBeInTheDocument();
  });

  it('ouvre les informations de démonstration depuis le pied de page', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Informations de démonstration' }));
    const dialog = screen.getByRole('dialog', { name: 'Informations de démonstration' });
    expect(within(dialog).getByText(/Aucune donnée personnelle n.est collectée/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/GitHub Pages/i)).toBeInTheDocument();
  });
});
