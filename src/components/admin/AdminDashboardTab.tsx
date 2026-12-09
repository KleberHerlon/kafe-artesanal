import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ShoppingBag,
  Receipt,
  Download,
  PlusCircle,
  Trash2,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  useStoreData,
  type ExpenseCategory,
  type OrderStatus,
  type StoredOrder,
} from '../../context/StoreDataContext';
import { GRIND_OPTIONS, STORE_CONFIG } from '../../config/storeConfig';
import { createOrderCode, formatBRL } from '../../utils/pix';
import type { FulfillmentMode } from '../../utils/whatsapp';

const STATUS_LABELS: Record<OrderStatus, { label: string; cls: string }> = {
  pendente: {
    label: 'Aguardando Pix',
    cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  pago: {
    label: 'Pago (Pix OK)',
    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  entregue: {
    label: 'Entregue',
    cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  cancelado: {
    label: 'Cancelado',
    cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
};

export const AdminDashboardTab: React.FC = () => {
  const {
    orders,
    products,
    expenses,
    recordOrder,
    updateOrderStatus,
    deleteOrder,
    addExpense,
    deleteExpense,
  } = useStoreData();

  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState<
    'all' | ExpenseCategory
  >('all');
  const [showManualForm, setShowManualForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);

  // Campos de venda manual (ex: venda presencial na feira)
  const [manualCustomer, setManualCustomer] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualProductId, setManualProductId] = useState(
    products[0]?.id ?? 'reserva-heliodora'
  );
  const [manualWeight, setManualWeight] = useState(
    products[0]?.variants[0]?.weight ?? '250g'
  );
  const [manualQty, setManualQty] = useState(1);
  const [manualChannel, setManualChannel] =
    useState<FulfillmentMode>('fair_pickup');
  const [manualStatus, setManualStatus] = useState<OrderStatus>('pago');

  // Campos de lançamento de gasto / custo
  const [expDate, setExpDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('embalagens');
  const [expDescription, setExpDescription] = useState('');
  const [expQtyLabel, setExpQtyLabel] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expNotes, setExpNotes] = useState('');

  const selectedManualProduct = useMemo(
    () => products.find((p) => p.id === manualProductId) ?? products[0],
    [products, manualProductId]
  );

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelado');
    const confirmedOrders = orders.filter(
      (o) => o.status === 'pago' || o.status === 'entregue'
    );
    const pendingOrders = orders.filter((o) => o.status === 'pendente');

    const confirmedRevenue = confirmedOrders.reduce((acc, o) => acc + o.total, 0);
    const pendingRevenue = pendingOrders.reduce((acc, o) => acc + o.total, 0);
    const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
    const totalUnits = validOrders.reduce((acc, o) => acc + o.totalQuantity, 0);
    const avgTicket =
      validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

    // Custos e Lucro Líquido
    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = confirmedRevenue - totalExpenses;
    const profitMargin =
      confirmedRevenue > 0 ? (netProfit / confirmedRevenue) * 100 : 0;

    // Breakdown de custos por categoria
    const expenseByCat = (
      Object.keys(EXPENSE_CATEGORIES) as ExpenseCategory[]
    )
      .map((cat) => {
        const items = expenses.filter((e) => e.category === cat);
        const sum = items.reduce((acc, i) => acc + i.amount, 0);
        return {
          category: cat,
          label: EXPENSE_CATEGORIES[cat].label,
          colorClass: EXPENSE_CATEGORIES[cat].colorClass,
          count: items.length,
          sum,
        };
      })
      .filter((c) => c.sum > 0)
      .sort((a, b) => b.sum - a.sum);

    // Breakdown por produto
    const productMap = new Map<
      string,
      { name: string; qty: number; revenue: number }
    >();
    validOrders.forEach((order) => {
      order.items.forEach((item) => {
        const key = `${item.productName} (${item.weight})`;
        const curr = productMap.get(key) ?? { name: key, qty: 0, revenue: 0 };
        curr.qty += item.quantity;
        curr.revenue += item.unitPrice * item.quantity;
        productMap.set(key, curr);
      });
    });

    const productBreakdown = Array.from(productMap.values()).sort(
      (a, b) => b.revenue - a.revenue
    );

    // Breakdown por modalidade
    const channelCounts = {
      fair_pickup: { label: 'Retirada na Feira', count: 0, total: 0 },
      fixed_pickup: { label: 'Retirada Residencial União', count: 0, total: 0 },
      app_delivery: { label: 'Delivery App (Uber/99)', count: 0, total: 0 },
    };

    validOrders.forEach((o) => {
      const bucket = channelCounts[o.fulfillmentMode];
      if (bucket) {
        bucket.count += 1;
        bucket.total += o.total;
      }
    });

    return {
      confirmedRevenue,
      pendingRevenue,
      totalOrders: validOrders.length,
      totalUnits,
      avgTicket,
      totalExpenses,
      netProfit,
      profitMargin,
      expenseByCat,
      productBreakdown,
      channelBreakdown: Object.values(channelCounts),
    };
  }, [orders, expenses]);

  const filteredOrders = useMemo(
    () =>
      statusFilter === 'all'
        ? orders
        : orders.filter((o) => o.status === statusFilter),
    [orders, statusFilter]
  );

  const filteredExpenses = useMemo(
    () =>
      expenseCategoryFilter === 'all'
        ? expenses
        : expenses.filter((e) => e.category === expenseCategoryFilter),
    [expenses, expenseCategoryFilter]
  );

  const handleAddManualSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedManualProduct) return;
    const variant =
      selectedManualProduct.variants.find((v) => v.weight === manualWeight) ??
      selectedManualProduct.variants[0];
    if (!variant) return;

    const qty = Math.max(1, Number(manualQty) || 1);
    const total = variant.price * qty;

    const channelLabel =
      manualChannel === 'fair_pickup'
        ? 'Venda Presencial / Feira'
        : manualChannel === 'fixed_pickup'
          ? 'Retirada Residencial União'
          : 'Delivery App (Uber Flash / 99)';

    const newOrder: StoredOrder = {
      orderCode: createOrderCode(),
      createdAt: new Date().toISOString(),
      customerName: manualCustomer.trim() || 'Cliente da Feira',
      customerPhone: manualPhone.trim() || '-',
      fulfillmentMode: manualChannel,
      fulfillmentLabel: channelLabel,
      items: [
        {
          productName: selectedManualProduct.name,
          weight: variant.weight,
          grind: GRIND_OPTIONS[1],
          quantity: qty,
          unitPrice: variant.price,
        },
      ],
      total,
      totalQuantity: qty,
      status: manualStatus,
      source: 'manual',
    };

    await recordOrder(newOrder);
    setManualCustomer('');
    setManualPhone('');
    setManualQty(1);
    setShowManualForm(false);
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(expAmount.replace(',', '.'));
    if (!expDescription.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      alert('Informe uma descrição e um valor válido maior que zero.');
      return;
    }

    await addExpense({
      expenseDate: expDate || new Date().toISOString().slice(0, 10),
      category: expCategory,
      description: expDescription.trim(),
      quantityLabel: expQtyLabel.trim() || undefined,
      amount: numericAmount,
      notes: expNotes.trim() || undefined,
    });

    setExpDescription('');
    setExpQtyLabel('');
    setExpAmount('');
    setExpNotes('');
    setShowExpenseForm(false);
  };

  const handleExportCsv = () => {
    const header = [
      'Codigo',
      'Data',
      'Cliente',
      'WhatsApp',
      'Modalidade',
      'Itens',
      'Qtd_Total',
      'Valor_BRL',
      'Status',
      'Origem',
    ].join(';');

    const rows = orders.map((o) => {
      const itemsText = o.items
        .map((i) => `${i.quantity}x ${i.productName} (${i.weight})`)
        .join(' | ');
      return [
        o.orderCode,
        new Date(o.createdAt).toLocaleString('pt-BR'),
        `"${o.customerName.replace(/"/g, '""')}"`,
        `"${o.customerPhone}"`,
        `"${o.fulfillmentLabel}"`,
        `"${itemsText.replace(/"/g, '""')}"`,
        o.totalQuantity,
        o.total.toFixed(2).replace('.', ','),
        o.status,
        o.source,
      ].join(';');
    });

    const csv = '\uFEFF' + [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vendas-kafe-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExpensesCsv = () => {
    const header = [
      'Data',
      'Categoria',
      'Descricao',
      'Quantidade',
      'Valor_BRL',
      'Observacoes',
    ].join(';');

    const rows = expenses.map((ex) =>
      [
        ex.expenseDate,
        `"${EXPENSE_CATEGORIES[ex.category].label}"`,
        `"${ex.description.replace(/"/g, '""')}"`,
        `"${(ex.quantityLabel ?? '').replace(/"/g, '""')}"`,
        ex.amount.toFixed(2).replace('.', ','),
        `"${(ex.notes ?? '').replace(/"/g, '""')}"`,
      ].join(';')
    );

    const csv = '\uFEFF' + [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `despesas-kafe-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxProductRev = Math.max(
    1,
    ...metrics.productBreakdown.map((p) => p.revenue)
  );
  const maxExpenseCat = Math.max(
    1,
    ...metrics.expenseByCat.map((c) => c.sum)
  );

  return (
    <div className="space-y-6">
      {/* Barra de Ações Rápidas */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C98A4B]/25 bg-[#1E140E] px-4 py-3 text-xs text-[#F7F2E8]/80">
        <span>
          <strong>Gestão Financeira Completa:</strong> acompanhe vendas,
          quantidades, custos (embalagens, adesivos, café) e o lucro líquido real
          sincronizados no Supabase.
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setShowManualForm((v) => !v);
              setShowExpenseForm(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C98A4B] px-3.5 py-1.5 font-semibold text-[#140D09] transition hover:bg-[#DFA566]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Registrar venda da feira</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowExpenseForm((v) => !v);
              setShowManualForm(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#4E6137] px-3.5 py-1.5 font-semibold text-white transition hover:bg-[#5E7443]"
          >
            <Wallet className="h-3.5 w-3.5" />
            <span>Lançar gasto / custo</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={orders.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F2E8]/20 px-3.5 py-1.5 font-semibold text-[#F7F2E8] transition hover:border-[#DFA566] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV Vendas</span>
          </button>

          <button
            type="button"
            onClick={handleExportExpensesCsv}
            disabled={expenses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F2E8]/20 px-3.5 py-1.5 font-semibold text-[#F7F2E8] transition hover:border-[#DFA566] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV Custos</span>
          </button>
        </div>
      </div>

      {/* Formulário de venda manual */}
      {showManualForm && (
        <form
          onSubmit={handleAddManualSale}
          className="rounded-2xl border border-[#C98A4B]/40 bg-[#1E140E] p-5"
        >
          <h3 className="font-serif text-xl font-semibold text-[#DFA566]">
            Lançar venda presencial / WhatsApp
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">Cliente</label>
              <input
                type="text"
                value={manualCustomer}
                onChange={(e) => setManualCustomer(e.target.value)}
                placeholder="Ex: Cliente Barraca"
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">Produto</label>
              <select
                value={manualProductId}
                onChange={(e) => {
                  const id = e.target.value;
                  setManualProductId(id);
                  const found = products.find((p) => p.id === id);
                  if (found?.variants[0]) {
                    setManualWeight(found.variants[0].weight);
                  }
                }}
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                Peso / Opção
              </label>
              <select
                value={manualWeight}
                onChange={(e) => setManualWeight(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              >
                {(selectedManualProduct?.variants ?? []).map((v) => (
                  <option key={v.weight} value={v.weight}>
                    {v.weight} — {formatBRL(v.price)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                Quantidade
              </label>
              <input
                type="number"
                min={1}
                value={manualQty}
                onChange={(e) => setManualQty(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">Canal</label>
              <select
                value={manualChannel}
                onChange={(e) =>
                  setManualChannel(e.target.value as FulfillmentMode)
                }
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              >
                <option value="fair_pickup">Barraca da Feira</option>
                <option value="fixed_pickup">Retirada Residencial União</option>
                <option value="app_delivery">Delivery App</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">Status</label>
              <select
                value={manualStatus}
                onChange={(e) => setManualStatus(e.target.value as OrderStatus)}
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              >
                <option value="pago">Pago</option>
                <option value="entregue">Entregue</option>
                <option value="pendente">Aguardando Pix</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                WhatsApp (opcional)
              </label>
              <input
                type="text"
                value={manualPhone}
                onChange={(e) => setManualPhone(e.target.value)}
                placeholder="(12) 9..."
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#C98A4B] px-4 py-2 text-xs font-bold text-[#140D09] hover:bg-[#DFA566]"
              >
                Salvar venda
              </button>
              <button
                type="button"
                onClick={() => setShowManualForm(false)}
                className="rounded-xl border border-[#F7F2E8]/20 px-3 py-2 text-xs text-[#F7F2E8]/75"
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Formulário de Gastos / Custos */}
      {showExpenseForm && (
        <form
          onSubmit={handleAddExpense}
          className="rounded-2xl border border-[#8CA46B]/45 bg-[#1E140E] p-5"
        >
          <h3 className="font-serif text-xl font-semibold text-[#8CA46B]">
            Registrar Custo ou Despesa (Embalagens, Adesivos, Café, etc.)
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                Categoria *
              </label>
              <select
                value={expCategory}
                onChange={(e) =>
                  setExpCategory(e.target.value as ExpenseCategory)
                }
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              >
                {(Object.keys(EXPENSE_CATEGORIES) as ExpenseCategory[]).map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {EXPENSE_CATEGORIES[cat].label}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                Descrição do gasto *
              </label>
              <input
                type="text"
                required
                value={expDescription}
                onChange={(e) => setExpDescription(e.target.value)}
                placeholder="Ex: 100 sacos kraft 250g / Adesivos rótulo"
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                Valor gasto (R$) *
              </label>
              <input
                type="text"
                required
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="Ex: 145,50"
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                Quantidade / Lote (opcional)
              </label>
              <input
                type="text"
                value={expQtyLabel}
                onChange={(e) => setExpQtyLabel(e.target.value)}
                placeholder="Ex: 100 un. / 15 kg / 200 rótulos"
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">Data</label>
              <input
                type="date"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#F7F2E8]/70">
                Observação (opcional)
              </label>
              <input
                type="text"
                value={expNotes}
                onChange={(e) => setExpNotes(e.target.value)}
                placeholder="Fornecedor / pagamento"
                className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowExpenseForm(false)}
              className="rounded-xl border border-[#F7F2E8]/20 px-4 py-2 text-xs text-[#F7F2E8]/75"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#4E6137] px-5 py-2 text-xs font-bold text-white hover:bg-[#5E7443]"
            >
              Registrar custo
            </button>
          </div>
        </form>
      )}

      {/* 5 KPIs Financeiros & Operacionais */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#C98A4B]/25 bg-[#1E140E] p-4">
          <div className="flex items-center justify-between text-xs text-[#F7F2E8]/65">
            <span>Receita Confirmada</span>
            <TrendingUp className="h-4 w-4 text-[#8CA46B]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-[#DFA566]">
            {formatBRL(metrics.confirmedRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-amber-300/80">
            + {formatBRL(metrics.pendingRevenue)} aguardando Pix
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/25 bg-[#1E140E] p-4">
          <div className="flex items-center justify-between text-xs text-[#F7F2E8]/65">
            <span>Custos & Despesas</span>
            <TrendingDown className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-rose-300">
            {formatBRL(metrics.totalExpenses)}
          </p>
          <p className="mt-1 text-[11px] text-[#F7F2E8]/55">
            {expenses.length} lançamento(s)
          </p>
        </div>

        <div
          className={`rounded-2xl border p-4 ${
            metrics.netProfit >= 0
              ? 'border-emerald-500/35 bg-emerald-950/25'
              : 'border-rose-500/35 bg-rose-950/25'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-[#F7F2E8]/75">
            <span>Lucro Líquido Real</span>
            <Wallet className="h-4 w-4 text-emerald-400" />
          </div>
          <p
            className={`mt-2 font-serif text-2xl font-bold ${
              metrics.netProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {formatBRL(metrics.netProfit)}
          </p>
          <p className="mt-1 text-[11px] text-[#F7F2E8]/65">
            Margem líquida: {metrics.profitMargin.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-4">
          <div className="flex items-center justify-between text-xs text-[#F7F2E8]/65">
            <span>Pedidos / Unidades</span>
            <ShoppingBag className="h-4 w-4 text-[#8CA46B]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-[#F7F2E8]">
            {metrics.totalOrders}{' '}
            <span className="text-sm font-normal text-[#F7F2E8]/65">
              ({metrics.totalUnits} un.)
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#F7F2E8]/55">
            Pedidos ativos no período
          </p>
        </div>

        <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-4">
          <div className="flex items-center justify-between text-xs text-[#F7F2E8]/65">
            <span>Ticket Médio</span>
            <Receipt className="h-4 w-4 text-[#DFA566]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-[#F7F2E8]">
            {formatBRL(metrics.avgTicket)}
          </p>
          <p className="mt-1 text-[11px] text-[#F7F2E8]/55">
            {STORE_CONFIG.brand.owner}
          </p>
        </div>
      </div>

      {/* Gráficos Analíticos: Ranking de Produtos + Despesas por Categoria + Modalidades */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ranking de Produtos */}
        <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-5 lg:col-span-5">
          <h3 className="font-serif text-xl font-semibold text-[#F7F2E8]">
            Vendas por Produto (Qtd & R$)
          </h3>
          {metrics.productBreakdown.length === 0 ? (
            <p className="mt-4 text-xs text-[#F7F2E8]/55">
              Ainda não há pedidos registrados.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {metrics.productBreakdown.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#F7F2E8]">
                      {item.name}
                    </span>
                    <span className="text-[#DFA566]">
                      <strong>{item.qty} un.</strong> · {formatBRL(item.revenue)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#140D09]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#C98A4B] to-[#8CA46B]"
                      style={{
                        width: `${Math.max(8, (item.revenue / maxProductRev) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Despesas por Categoria */}
        <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-5 lg:col-span-4">
          <h3 className="font-serif text-xl font-semibold text-[#F7F2E8]">
            Custos por Categoria
          </h3>
          {metrics.expenseByCat.length === 0 ? (
            <p className="mt-4 text-xs text-[#F7F2E8]/55">
              Nenhum gasto lançado ainda. Clique em{' '}
              <strong>Lançar gasto / custo</strong> acima para registrar
              embalagens, adesivos, café e despesas da barraca.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {metrics.expenseByCat.map((cat) => {
                const pct =
                  metrics.totalExpenses > 0
                    ? (cat.sum / metrics.totalExpenses) * 100
                    : 0;
                return (
                  <div key={cat.category}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#F7F2E8]">
                        {cat.label}
                      </span>
                      <span className="text-rose-300">
                        {formatBRL(cat.sum)}{' '}
                        <span className="text-[#F7F2E8]/50">
                          ({pct.toFixed(0)}%)
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#140D09]">
                      <div
                        className={`h-full rounded-full ${cat.colorClass}`}
                        style={{
                          width: `${Math.max(8, (cat.sum / maxExpenseCat) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Vendas por Modalidade */}
        <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-5 lg:col-span-3">
          <h3 className="font-serif text-xl font-semibold text-[#F7F2E8]">
            Por Canal
          </h3>
          <div className="mt-4 space-y-2.5">
            {metrics.channelBreakdown.map((ch) => (
              <div
                key={ch.label}
                className="flex items-center justify-between rounded-xl border border-[#F7F2E8]/10 bg-[#140D09] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#F7F2E8]">{ch.label}</p>
                  <p className="text-[11px] text-[#F7F2E8]/55">
                    {ch.count} pedido(s)
                  </p>
                </div>
                <span className="font-serif text-base font-bold text-[#DFA566]">
                  {formatBRL(ch.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabela de Custos & Despesas */}
      <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-2xl font-semibold text-[#F7F2E8]">
            Controle de Custos & Insumos
          </h3>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setExpenseCategoryFilter('all')}
              className={`rounded-full px-3 py-1 font-semibold transition ${
                expenseCategoryFilter === 'all'
                  ? 'bg-[#8CA46B] text-[#140D09]'
                  : 'bg-[#140D09] text-[#F7F2E8]/70 hover:text-[#F7F2E8]'
              }`}
            >
              Todas
            </button>
            {(Object.keys(EXPENSE_CATEGORIES) as ExpenseCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setExpenseCategoryFilter(cat)}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  expenseCategoryFilter === cat
                    ? 'bg-[#8CA46B] text-[#140D09]'
                    : 'bg-[#140D09] text-[#F7F2E8]/70 hover:text-[#F7F2E8]'
                }`}
              >
                {EXPENSE_CATEGORIES[cat].label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#F7F2E8]/55">
            Nenhum gasto registrado neste filtro.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#F7F2E8]/10 text-[#F7F2E8]/55">
                  <th className="py-2.5 pr-3">Data</th>
                  <th className="py-2.5 pr-3">Categoria</th>
                  <th className="py-2.5 pr-3">Descrição</th>
                  <th className="py-2.5 pr-3">Quantidade / Lote</th>
                  <th className="py-2.5 pr-3">Valor</th>
                  <th className="py-2.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F7F2E8]/10">
                {filteredExpenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3 pr-3 font-mono text-[#DFA566]">
                      {ex.expenseDate.split('-').reverse().join('/')}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full border border-[#F7F2E8]/15 bg-[#140D09] px-2.5 py-0.5 text-[11px]">
                        {EXPENSE_CATEGORIES[ex.category].label}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#F7F2E8]">
                        {ex.description}
                      </p>
                      {ex.notes && (
                        <p className="text-[11px] text-[#F7F2E8]/55">
                          {ex.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-[#F7F2E8]/75">
                      {ex.quantityLabel || '—'}
                    </td>
                    <td className="py-3 pr-3 font-serif text-base font-bold text-rose-300">
                      {formatBRL(ex.amount)}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteExpense(ex.id)}
                        title="Excluir gasto"
                        className="rounded-lg p-1.5 text-[#F7F2E8]/40 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lista de Pedidos */}
      <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-2xl font-semibold text-[#F7F2E8]">
            Histórico de Pedidos & Controle Pix
          </h3>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'pendente', label: 'Aguardando Pix' },
                { id: 'pago', label: 'Pagos' },
                { id: 'entregue', label: 'Entregues' },
                { id: 'cancelado', label: 'Cancelados' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  statusFilter === f.id
                    ? 'bg-[#C98A4B] text-[#140D09]'
                    : 'bg-[#140D09] text-[#F7F2E8]/70 hover:text-[#F7F2E8]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#F7F2E8]/55">
            Nenhum pedido encontrado neste filtro.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#F7F2E8]/10 text-[#F7F2E8]/55">
                  <th className="py-2.5 pr-3">Código / Data</th>
                  <th className="py-2.5 pr-3">Cliente</th>
                  <th className="py-2.5 pr-3">Itens & Quantidade</th>
                  <th className="py-2.5 pr-3">Modalidade</th>
                  <th className="py-2.5 pr-3">Valor</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F7F2E8]/10">
                {filteredOrders.map((order) => (
                  <tr key={order.orderCode} className="align-top">
                    <td className="py-3 pr-3">
                      <span className="font-mono font-bold text-[#DFA566]">
                        #{order.orderCode}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[#F7F2E8]/55">
                        {new Date(order.createdAt).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#F7F2E8]">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-[#F7F2E8]/60">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <ul className="space-y-0.5 text-[#F7F2E8]/85">
                        {order.items.map((it, idx) => (
                          <li key={idx}>
                            <strong>{it.quantity}×</strong> {it.productName} (
                            {it.weight})
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3 pr-3 text-[#F7F2E8]/75">
                      {order.fulfillmentLabel}
                    </td>
                    <td className="py-3 pr-3 font-serif text-base font-bold text-[#F7F2E8]">
                      {formatBRL(order.total)}
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.orderCode,
                            e.target.value as OrderStatus
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          STATUS_LABELS[order.status].cls
                        } bg-[#140D09]`}
                      >
                        <option value="pendente">Aguardando Pix</option>
                        <option value="pago">Pago (Pix OK)</option>
                        <option value="entregue">Entregue</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {order.status === 'pendente' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(order.orderCode, 'pago')
                            }
                            title="Confirmar pagamento Pix"
                            className="rounded-lg bg-[#4E6137]/40 p-1.5 text-[#8CA46B] hover:bg-[#4E6137]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {order.status === 'pago' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(order.orderCode, 'entregue')
                            }
                            title="Marcar como entregue"
                            className="rounded-lg bg-sky-500/20 p-1.5 text-sky-300 hover:bg-sky-500/35"
                          >
                            <Clock className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteOrder(order.orderCode)}
                          title="Excluir registro"
                          className="rounded-lg p-1.5 text-[#F7F2E8]/40 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
