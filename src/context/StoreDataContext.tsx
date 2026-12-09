import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  STORE_CONFIG,
  type CoffeeProduct,
  type ProductVariant,
  type SensoryProfile,
} from '../config/storeConfig';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { FulfillmentMode, OrderCartItem } from '../utils/whatsapp';

export type OrderStatus = 'pendente' | 'pago' | 'entregue' | 'cancelado';

export interface StoredOrder {
  orderCode: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  fulfillmentLabel: string;
  items: OrderCartItem[];
  total: number;
  totalQuantity: number;
  status: OrderStatus;
  source: 'site' | 'manual';
  notes?: string;
}

export type ExpenseCategory =
  | 'cafe'
  | 'embalagens'
  | 'adesivos'
  | 'coadores'
  | 'feira'
  | 'transporte'
  | 'outros';

export interface StoredExpense {
  id: string;
  expenseDate: string; // YYYY-MM-DD
  category: ExpenseCategory;
  description: string;
  quantityLabel?: string;
  amount: number;
  notes?: string;
  createdAt: string;
}

export const EXPENSE_CATEGORIES: Record<
  ExpenseCategory,
  { label: string; colorClass: string }
> = {
  cafe: { label: 'Café (Grão / Torra)', colorClass: 'bg-[#C98A4B]' },
  embalagens: { label: 'Embalagens / Saquinhos', colorClass: 'bg-[#8CA46B]' },
  adesivos: { label: 'Adesivos & Rótulos', colorClass: 'bg-sky-400' },
  coadores: { label: 'Coadores & Xícaras', colorClass: 'bg-amber-400' },
  feira: { label: 'Feira / Estrutura', colorClass: 'bg-purple-400' },
  transporte: { label: 'Transporte / Entregas', colorClass: 'bg-orange-400' },
  outros: { label: 'Outros Custos', colorClass: 'bg-zinc-400' },
};

const PRODUCTS_STORAGE_KEY = 'kafe_products_v2';
const ORDERS_STORAGE_KEY = 'kafe_orders_v2';
const EXPENSES_STORAGE_KEY = 'kafe_expenses_v2';

function loadStoredProducts(): CoffeeProduct[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return STORE_CONFIG.products;
    const parsed = JSON.parse(raw) as CoffeeProduct[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : STORE_CONFIG.products;
  } catch {
    return STORE_CONFIG.products;
  }
}

function loadStoredOrders(): StoredOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredExpenses(): StoredExpense[] {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredExpense[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface DbProductRow {
  id: string;
  name: string;
  subtitle: string;
  category: 'cafe' | 'combo';
  roast_label: string;
  origin: string;
  badge: string;
  tasting_notes: string[];
  aroma: string;
  flavor: string;
  aftertaste: string;
  acidity_note: string;
  body_note: string;
  process: string;
  altitude: string;
  description: string;
  brew_suggestions: string;
  image: string;
  is_featured: boolean;
  allows_grind_choice: boolean;
  default_grind: string;
  active: boolean;
  sensory: SensoryProfile;
  variants: ProductVariant[];
}

function mapDbProductToApp(row: DbProductRow): CoffeeProduct {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category,
    roastLabel: row.roast_label,
    origin: row.origin,
    badge: row.badge,
    tastingNotes: row.tasting_notes ?? [],
    aroma: row.aroma,
    flavor: row.flavor,
    aftertaste: row.aftertaste,
    acidityNote: row.acidity_note,
    bodyNote: row.body_note,
    process: row.process,
    altitude: row.altitude,
    description: row.description,
    brewSuggestions: row.brew_suggestions,
    image: row.image,
    isFeatured: row.is_featured,
    allowsGrindChoice: row.allows_grind_choice,
    defaultGrind: row.default_grind,
    active: row.active,
    sensory: row.sensory,
    variants: row.variants,
  };
}

function mapAppProductToDb(p: CoffeeProduct, sortOrder = 0) {
  return {
    id: p.id,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    roast_label: p.roastLabel,
    origin: p.origin,
    badge: p.badge,
    tasting_notes: p.tastingNotes,
    aroma: p.aroma,
    flavor: p.flavor,
    aftertaste: p.aftertaste,
    acidity_note: p.acidityNote,
    body_note: p.bodyNote,
    process: p.process,
    altitude: p.altitude,
    description: p.description,
    brew_suggestions: p.brewSuggestions,
    image: p.image,
    is_featured: Boolean(p.isFeatured),
    allows_grind_choice: p.allowsGrindChoice,
    default_grind: p.defaultGrind,
    active: p.active !== false,
    sensory: p.sensory,
    variants: p.variants,
    sort_order: sortOrder,
    updated_at: new Date().toISOString(),
  };
}

interface DbOrderRow {
  order_code: string;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  fulfillment_mode: FulfillmentMode;
  fulfillment_label: string;
  items: OrderCartItem[];
  total: number | string;
  total_quantity: number;
  status: OrderStatus;
  source: 'site' | 'manual';
  notes: string | null;
}

function mapDbOrderToApp(row: DbOrderRow): StoredOrder {
  return {
    orderCode: row.order_code,
    createdAt: row.created_at,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    fulfillmentMode: row.fulfillment_mode,
    fulfillmentLabel: row.fulfillment_label,
    items: row.items ?? [],
    total: Number(row.total),
    totalQuantity: Number(row.total_quantity),
    status: row.status,
    source: row.source,
    notes: row.notes ?? undefined,
  };
}

interface DbExpenseRow {
  id: string;
  expense_date: string;
  category: ExpenseCategory;
  description: string;
  quantity_label: string | null;
  amount: number | string;
  notes: string | null;
  created_at: string;
}

function mapDbExpenseToApp(row: DbExpenseRow): StoredExpense {
  return {
    id: row.id,
    expenseDate: row.expense_date,
    category: row.category,
    description: row.description,
    quantityLabel: row.quantity_label ?? undefined,
    amount: Number(row.amount),
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
  };
}

interface StoreDataContextValue {
  products: CoffeeProduct[];
  activeProducts: CoffeeProduct[];
  orders: StoredOrder[];
  expenses: StoredExpense[];
  cloudStatus: 'connected' | 'local';
  isSyncingAdmin: boolean;
  storageError: string | null;
  clearStorageError: () => void;
  refreshPublicProducts: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  addProduct: (product: CoffeeProduct) => Promise<void>;
  updateProduct: (product: CoffeeProduct) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  toggleProductActive: (productId: string) => Promise<void>;
  resetProductsToDefault: () => Promise<void>;
  recordOrder: (order: StoredOrder) => Promise<void>;
  updateOrderStatus: (orderCode: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderCode: string) => Promise<void>;
  addExpense: (
    expense: Omit<StoredExpense, 'id' | 'createdAt'>
  ) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

const StoreDataContext = createContext<StoreDataContextValue | undefined>(
  undefined
);

export const StoreDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [products, setProducts] = useState<CoffeeProduct[]>(loadStoredProducts);
  const [orders, setOrders] = useState<StoredOrder[]>(loadStoredOrders);
  const [expenses, setExpenses] = useState<StoredExpense[]>(loadStoredExpenses);
  const [cloudStatus, setCloudStatus] = useState<'connected' | 'local'>(
    isSupabaseConfigured ? 'connected' : 'local'
  );
  const [isSyncingAdmin, setIsSyncingAdmin] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
      setStorageError(null);
    } catch {
      setStorageError(
        'Limite de cache local atingido. Em modo nuvem as imagens ficam no Supabase Storage.'
      );
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignora silenciosamente
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      // ignora silenciosamente
    }
  }, [expenses]);

  const refreshPublicProducts = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('kafe_products')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        setProducts((data as DbProductRow[]).map(mapDbProductToApp));
        setCloudStatus('connected');
      }
    } catch {
      setCloudStatus('local');
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!supabase) return;
    setIsSyncingAdmin(true);
    try {
      const [prodRes, ordRes, expRes] = await Promise.all([
        supabase
          .from('kafe_products')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase
          .from('kafe_orders')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('kafe_expenses')
          .select('*')
          .order('expense_date', { ascending: false })
          .order('created_at', { ascending: false }),
      ]);

      if (!prodRes.error && prodRes.data) {
        setProducts((prodRes.data as DbProductRow[]).map(mapDbProductToApp));
      }
      if (!ordRes.error && ordRes.data) {
        setOrders((ordRes.data as DbOrderRow[]).map(mapDbOrderToApp));
      }
      if (!expRes.error && expRes.data) {
        setExpenses((expRes.data as DbExpenseRow[]).map(mapDbExpenseToApp));
      }
      setCloudStatus('connected');
    } catch {
      setCloudStatus('local');
    } finally {
      setIsSyncingAdmin(false);
    }
  }, []);

  // Carrega produtos públicos do Supabase ao abrir o site
  useEffect(() => {
    refreshPublicProducts();
  }, [refreshPublicProducts]);

  const clearStorageError = useCallback(() => setStorageError(null), []);

  const addProduct = useCallback(async (product: CoffeeProduct) => {
    setProducts((prev) => [product, ...prev]);
    if (supabase) {
      await supabase.from('kafe_products').insert(mapAppProductToDb(product, 0));
    }
  }, []);

  const updateProduct = useCallback(async (updated: CoffeeProduct) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    if (supabase) {
      await supabase
        .from('kafe_products')
        .upsert(mapAppProductToDb(updated, 0), { onConflict: 'id' });
    }
  }, []);

  const deleteProduct = useCallback(async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (supabase) {
      await supabase.from('kafe_products').delete().eq('id', productId);
    }
  }, []);

  const toggleProductActive = useCallback(
    async (productId: string) => {
      const target = products.find((p) => p.id === productId);
      const nextActive = target ? target.active === false : true;
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, active: nextActive } : p))
      );
      if (supabase) {
        await supabase
          .from('kafe_products')
          .update({ active: nextActive, updated_at: new Date().toISOString() })
          .eq('id', productId);
      }
    },
    [products]
  );

  const resetProductsToDefault = useCallback(async () => {
    setProducts(STORE_CONFIG.products);
    if (supabase) {
      const rows = STORE_CONFIG.products.map((p, idx) =>
        mapAppProductToDb(p, idx + 1)
      );
      await supabase.from('kafe_products').upsert(rows, { onConflict: 'id' });
    }
  }, []);

  const recordOrder = useCallback(async (order: StoredOrder) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.orderCode === order.orderCode);
      if (exists) {
        return prev.map((o) =>
          o.orderCode === order.orderCode ? { ...order, status: o.status } : o
        );
      }
      return [order, ...prev];
    });

    if (supabase) {
      await supabase.from('kafe_orders').insert({
        order_code: order.orderCode,
        created_at: order.createdAt,
        customer_name: order.customerName,
        customer_phone: order.customerPhone,
        fulfillment_mode: order.fulfillmentMode,
        fulfillment_label: order.fulfillmentLabel,
        items: order.items,
        total: order.total,
        total_quantity: order.totalQuantity,
        status: order.status,
        source: order.source,
        notes: order.notes ?? null,
      });
    }
  }, []);

  const updateOrderStatus = useCallback(
    async (orderCode: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.orderCode === orderCode ? { ...o, status } : o))
      );
      if (supabase) {
        await supabase
          .from('kafe_orders')
          .update({ status })
          .eq('order_code', orderCode);
      }
    },
    []
  );

  const deleteOrder = useCallback(async (orderCode: string) => {
    setOrders((prev) => prev.filter((o) => o.orderCode !== orderCode));
    if (supabase) {
      await supabase.from('kafe_orders').delete().eq('order_code', orderCode);
    }
  }, []);

  const addExpense = useCallback(
    async (expense: Omit<StoredExpense, 'id' | 'createdAt'>) => {
      const localId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `exp-${Date.now()}`;
      const newExpense: StoredExpense = {
        ...expense,
        id: localId,
        createdAt: new Date().toISOString(),
      };

      setExpenses((prev) => [newExpense, ...prev]);

      if (supabase) {
        const { data, error } = await supabase
          .from('kafe_expenses')
          .insert({
            expense_date: expense.expenseDate,
            category: expense.category,
            description: expense.description,
            quantity_label: expense.quantityLabel ?? null,
            amount: expense.amount,
            notes: expense.notes ?? null,
          })
          .select('*')
          .single();

        if (!error && data) {
          const mapped = mapDbExpenseToApp(data as DbExpenseRow);
          setExpenses((prev) =>
            prev.map((e) => (e.id === localId ? mapped : e))
          );
        }
      }
    },
    []
  );

  const deleteExpense = useCallback(async (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (supabase) {
      await supabase.from('kafe_expenses').delete().eq('id', id);
    }
  }, []);

  const activeProducts = useMemo(
    () => products.filter((p) => p.active !== false),
    [products]
  );

  return (
    <StoreDataContext.Provider
      value={{
        products,
        activeProducts,
        orders,
        expenses,
        cloudStatus,
        isSyncingAdmin,
        storageError,
        clearStorageError,
        refreshPublicProducts,
        refreshAdminData,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductActive,
        resetProductsToDefault,
        recordOrder,
        updateOrderStatus,
        deleteOrder,
        addExpense,
        deleteExpense,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
};

export function useStoreData(): StoreDataContextValue {
  const ctx = useContext(StoreDataContext);
  if (!ctx) {
    throw new Error('useStoreData deve ser usado dentro de StoreDataProvider');
  }
  return ctx;
}
