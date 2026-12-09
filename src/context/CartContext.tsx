import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  STORE_CONFIG,
  type CoffeeProduct,
  type ProductWeight,
} from '../config/storeConfig';
import type { FulfillmentMode } from '../utils/whatsapp';

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  image: string;
  weight: ProductWeight;
  grind: string;
  unitPrice: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  selectedFairId: string;
  selectedFulfillmentMode: FulfillmentMode;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  setSelectedFairId: (fairId: string) => void;
  setSelectedFulfillmentMode: (mode: FulfillmentMode) => void;
  addToCart: (
    product: CoffeeProduct,
    weight: ProductWeight,
    grind: string,
    quantity?: number
  ) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  selectFairAndOpen: (fairId: string) => void;
  selectFixedPickupAndOpen: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedFairId, setSelectedFairId] = useState<string>(
    STORE_CONFIG.fairs[0]?.id ?? 'feira-noturna-centro-juventude'
  );
  const [selectedFulfillmentMode, setSelectedFulfillmentMode] =
    useState<FulfillmentMode>('fair_pickup');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: CoffeeProduct, weight: ProductWeight, grind: string, quantity = 1) => {
      const variant =
        product.variants.find((v) => v.weight === weight) ?? product.variants[0];
      if (!variant) return;

      const key = `${product.id}__${variant.weight}__${grind}`;
      setItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            productName: product.name,
            image: product.image,
            weight: variant.weight,
            grind,
            unitPrice: variant.price,
            quantity,
          },
        ];
      });

      showToast(`${product.name} (${variant.weight}) adicionado à sacola!`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const selectFairAndOpen = useCallback(
    (fairId: string) => {
      setSelectedFairId(fairId);
      setSelectedFulfillmentMode('fair_pickup');
      if (items.length === 0) {
        const el = document.getElementById('catalogo');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
        const fairName =
          STORE_CONFIG.fairs.find((f) => f.id === fairId)?.name ?? 'feira selecionada';
        showToast(`Retirada definida para ${fairName}. Escolha seu café abaixo!`);
      } else {
        setIsDrawerOpen(true);
      }
    },
    [items.length, showToast]
  );

  const selectFixedPickupAndOpen = useCallback(() => {
    setSelectedFulfillmentMode('fixed_pickup');
    if (items.length === 0) {
      const el = document.getElementById('catalogo');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      showToast('Retirada no Residencial União selecionada! Escolha seu café abaixo.');
    } else {
      setIsDrawerOpen(true);
    }
  }, [items.length, showToast]);

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        isDrawerOpen,
        selectedFairId,
        selectedFulfillmentMode,
        toastMessage,
        openDrawer,
        closeDrawer,
        setSelectedFairId,
        setSelectedFulfillmentMode,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        selectFairAndOpen,
        selectFixedPickupAndOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart deve ser usado dentro de CartProvider');
  }
  return ctx;
}
