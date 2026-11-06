'use client';

import React, { useEffect } from 'react';
import { ProductArt } from '../../shared/components/svg/ProductArt';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { IconButton } from '../../shared/components/ui/IconButton';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { formatCurrencyRp } from '../../shared/utils/hijri';

export const CartDrawer: React.FC = () => {
  const {
    cartOpen,
    setCartOpen,
    demoOrder,
    setDemoOrder,
    cartItems,
    cartSubtotal,
    adjustCartQty,
    checkoutCart,
    checkoutPending,
    checkoutError,
    t,
  } = useKhatmine();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (cartOpen || demoOrder)) {
        setCartOpen(false);
        setDemoOrder(null);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [cartOpen, demoOrder, setCartOpen, setDemoOrder]);

  useEffect(() => {
    const hasOverlay = cartOpen || Boolean(demoOrder);
    document.body.style.overflow = hasOverlay ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen, demoOrder]);

  if (!cartOpen && !demoOrder) return null;

  const handleClose = () => {
    setCartOpen(false);
    setDemoOrder(null);
  };

  if (demoOrder) {
    return (
      <div
        className="scrim center"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="okc">
            <Icon name="check" size={26} />
          </div>
          <h2>{t('orderT')}</h2>
          <p>{t('orderD')}</p>
          <p>
            <b>{t('orderNo')}:</b> {demoOrder.no}
            <br />
            <b>{t('totalP')}:</b> {formatCurrencyRp(demoOrder.total)}
          </p>
          <div className="row2">
            <Button variant="ink" onClick={handleClose}>
              {t('close')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="scrim"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <aside className="sheet" role="dialog" aria-modal="true" aria-label={t('cartT')}>
        <div className="sh-h">
          <h2>{t('cartT')}</h2>
          <IconButton aria-label={t('close')} onClick={handleClose}>
            <Icon name="x" size={16} />
          </IconButton>
        </div>

        {cartItems.length > 0 ? (
          <>
            {cartItems.map((line) => (
              <div key={line.p.id} className="cl">
                <div className="thumb">
                  <ProductArt product={line.p} />
                </div>
                <div className="cl-t">
                  <b>{line.p.n}</b>
                  <span>{formatCurrencyRp(line.p.price)}</span>
                </div>
                <div className="qty">
                  <IconButton
                    size="sm"
                    aria-label="minus"
                    onClick={() => adjustCartQty(line.p.id, -1)}
                  >
                    <Icon name="minus" size={14} />
                  </IconButton>
                  <b>{line.q}</b>
                  <IconButton
                    size="sm"
                    aria-label="plus"
                    onClick={() => adjustCartQty(line.p.id, 1)}
                  >
                    <Icon name="plus" size={14} />
                  </IconButton>
                </div>
              </div>
            ))}

            <div className="tot">
              <span>{t('sub')}</span>
              <span>{formatCurrencyRp(cartSubtotal)}</span>
            </div>
            <div className="tot">
              <span>{t('ship')}</span>
              <span>{t('free')}</span>
            </div>
            <div className="tot big">
              <span>{t('totalP')}</span>
              <span>{formatCurrencyRp(cartSubtotal)}</span>
            </div>
          </>
        ) : (
          <p className="lede" style={{ margin: '20px 0' }}>
            {t('cartEmpty')}
          </p>
        )}

        {import.meta.env.PROD ? (
          <p className="note" role="status">{t('checkoutUnavailable')}</p>
        ) : (
          <>
            <Button
              variant="ink"
              block
              disabled={cartItems.length === 0 || checkoutPending}
              onClick={checkoutCart}
            >
              {checkoutPending ? t('checkoutPending') : t('checkout')}
              {!checkoutPending && <Icon name="arrow-right" size={16} />}
            </Button>
            {checkoutError && <p className="note" role="alert">{t('checkoutError')}</p>}
          </>
        )}
        <p className="note">{t('demoNote')}</p>
      </aside>
    </div>
  );
};
