'use client';

import React, { useState } from 'react';
import type { ProductCategoryFilter } from '../../shared/types';
import { ProductArt } from '../../shared/components/svg/ProductArt';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { formatCurrencyRp } from '../../shared/utils/hijri';

const CATEGORIES: ReadonlyArray<readonly [ProductCategoryFilter, string]> = [
  ['all', 'cAll'],
  ['mushaf', 'cMushaf'],
  ['tafsir', 'cTafsir'],
  ['acc', 'cAcc'],
];

export const StorePage: React.FC = () => {
  const { state, catalog, catalogStatus, cartCount, addToCart, setCartOpen, lang, t } = useKhatmine();
  const [selectedCat, setSelectedCat] = useState<ProductCategoryFilter>('all');

  const filteredProducts = catalog.filter(
    (p) => selectedCat === 'all' || p.cat === selectedCat
  );

  return (
    <section className="page rise">
      <div className="wrap">
        <div className="store-h">
          <div>
            <h1 className="ttl">{t('storeT')}</h1>
            <p className="lede">{t('storeD')}</p>
          </div>
          <Button onClick={() => setCartOpen(true)}>
            <Icon name="cart" size={16} />
            {t('cartT')} ({cartCount})
          </Button>
        </div>

        <p className="lede" role="status" aria-live="polite">
          {catalogStatus === 'loading'
            ? t('catalogLoading')
            : catalogStatus === 'fallback'
              ? t('catalogFallback')
              : t('catalogReady')}
        </p>

        <div className="chipsrow">
          {CATEGORIES.map(([catId, labelKey]) => (
            <button
              key={catId}
              type="button"
              className="chip"
              aria-pressed={selectedCat === catId}
              onClick={() => setSelectedCat(catId)}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>

        <div className="shop">
          {filteredProducts.map((product) => {
            const qty = state.cart[product.id] || 0;
            return (
              <article key={product.id} className="prod">
                <div className="prod-art">
                  {product.badge && <span className="tag">{product.badge[lang]}</span>}
                  <ProductArt product={product} />
                </div>
                <h3>{product.n}</h3>
                <p>{product.d[lang]}</p>
                {qty > 0 && <span className="incart">{t('inCart', { n: qty })}</span>}
                <div className="prod-f">
                  <span className="price">{formatCurrencyRp(product.price)}</span>
                  <Button
                    variant="ink"
                    size="sm"
                    onClick={() => addToCart(product.id)}
                  >
                    <Icon name="plus" size={14} />
                    {t('add')}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
