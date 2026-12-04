import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  PieChart,
  Plus,
  RotateCcw,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { EXTRA_TRANSLATIONS } from '../i18n/communityAndFieldTranslations';
import { translateExpenseCategory } from '../i18n/translations';
import { ExpenseCategory, ExpenseItem } from '../types/fishing';

interface ExpensesPanelProps {
  expenses: ExpenseItem[];
  onAddExpense: (expense: Omit<ExpenseItem, 'id'>) => Promise<void>;
  onDeleteExpense: (id: string) => void;
  compact?: boolean;
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Gorivo auto',
  'Penta',
  'Hrana',
  'Piće',
  'Mamci',
  'Oprema',
  'Dozvole',
];

const CUSTOM_CATEGORIES_STORAGE_KEY = 'efh_custom_expense_categories_v1';
const OTHER_SENTINEL = '__OTHER_CUSTOM__';

const KNOWN_CATEGORY_COLORS: Record<string, string> = {
  'Gorivo auto': '#0284C7',
  Penta: '#1D4ED8',
  Hrana: '#B45309',
  Piće: '#D97706',
  Mamci: '#2D6A4F',
  Oprema: '#134E3A',
  Dozvole: '#0F766E',
  'Gorivo / Ostalo': '#64748B',
};

const DYNAMIC_PALETTE = [
  '#0E7490',
  '#4338CA',
  '#BE185D',
  '#B45309',
  '#047857',
  '#7C2D12',
  '#6D28D9',
  '#0369A1',
  '#3F6212',
  '#9A3412',
];

function getCategoryColor(category: string): string {
  if (KNOWN_CATEGORY_COLORS[category]) return KNOWN_CATEGORY_COLORS[category];
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  return DYNAMIC_PALETTE[hash % DYNAMIC_PALETTE.length];
}

function getCurrentMonthKey(): string {
  return new Date().toISOString().slice(0, 7);
}

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr) || new Date().getFullYear();
  const m = (Number(mStr) || 1) - 1;
  const d = new Date(Date.UTC(y, m + deltaMonths, 1));
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${yy}-${mm}`;
}

function formatMonthLabel(monthKey: string, locale: string, short = false): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!y || !m) return monthKey;
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return new Intl.DateTimeFormat(locale, {
    month: short ? 'short' : 'long',
    year: short ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export const ExpensesPanel: React.FC<ExpensesPanelProps> = ({
  expenses,
  onAddExpense,
  onDeleteExpense,
  compact = false,
}) => {
  const { t, lang, locale } = useI18n();
  const extra = EXTRA_TRANSLATIONS[lang] || EXTRA_TRANSLATIONS.sr;
  const isSr = lang === 'sr';
  const currentMonth = getCurrentMonthKey();

  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth);
  const [chartMode, setChartMode] = useState<'categories' | 'monthly'>('categories');
  const [listScope, setListScope] = useState<'month' | 'all'>('month');

  // Fully user-managed category list (every offered category can be deleted & custom categories added)
  const [categories, setCategories] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_CATEGORIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.trim().slice(0, 60));
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return [...EXPENSE_CATEGORIES];
  });

  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<string>(() =>
    categories[0] || OTHER_SENTINEL
  );
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState<string>(getTodayDateKey());
  const [expSaving, setExpSaving] = useState(false);
  const [categoryNotice, setCategoryNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch {
      // ignore quota
    }
  }, [categories]);

  // Keep selected category valid if user deletes the active one
  useEffect(() => {
    if (expCategory !== OTHER_SENTINEL && !categories.includes(expCategory)) {
      setExpCategory(categories[0] || OTHER_SENTINEL);
    }
  }, [categories, expCategory]);

  const handleAddCustomCategory = (rawName?: string): string | null => {
    const clean = (rawName ?? customCategoryInput).trim().slice(0, 60);
    if (!clean) return null;
    const existing = categories.find((c) => c.toLowerCase() === clean.toLowerCase());
    if (existing) {
      setExpCategory(existing);
      setCustomCategoryInput('');
      return existing;
    }
    setCategories((prev) => [...prev, clean]);
    setExpCategory(clean);
    setCustomCategoryInput('');
    setCategoryNotice(
      isSr
        ? `Kategorija „${clean}“ je dodata u tvoju listu.`
        : `Category "${clean}" added to your list.`
    );
    return clean;
  };

  const handleDeleteCategory = (catToRemove: string) => {
    setCategories((prev) => prev.filter((c) => c !== catToRemove));
    setCategoryNotice(
      isSr
        ? `Uklonjena kategorija „${translateExpenseCategory(catToRemove, lang)}“ iz ponude (stari troškovi ostaju sačuvani).`
        : `Removed "${translateExpenseCategory(catToRemove, lang)}" from options (past expenses stay saved).`
    );
  };

  const handleClearAllCategories = () => {
    setCategories([]);
    setExpCategory(OTHER_SENTINEL);
    setCategoryNotice(
      isSr
        ? 'Lista ponuđenih kategorija je ispražnjena — dodaj samo svoje kategorije ispod.'
        : 'Category list cleared — add your own categories below.'
    );
  };

  const handleRestoreDefaultCategories = () => {
    setCategories([...EXPENSE_CATEGORIES]);
    setExpCategory(EXPENSE_CATEGORIES[0]);
    setCategoryNotice(
      isSr ? 'Vraćene su početne podrazumevane kategorije.' : 'Default categories restored.'
    );
  };

  const totalAllTimeRsd = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amountRsd, 0),
    [expenses]
  );

  const monthExpenses = useMemo(
    () => expenses.filter((e) => (e.spentAt || '').slice(0, 7) === selectedMonth),
    [expenses, selectedMonth]
  );

  const monthlyTotalRsd = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + e.amountRsd, 0),
    [monthExpenses]
  );

  // Dynamically aggregate ALL categories present in monthExpenses (including custom or deleted ones!)
  const monthlyBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of monthExpenses) {
      const key = (e.category || 'Ostalo').trim();
      map.set(key, (map.get(key) || 0) + e.amountRsd);
    }
    return Array.from(map.entries())
      .map(([category, total]) => {
        const pct = monthlyTotalRsd > 0 ? Math.round((total / monthlyTotalRsd) * 100) : 0;
        return {
          category,
          total,
          pct,
          color: getCategoryColor(category),
        };
      })
      .filter((x) => x.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [monthExpenses, monthlyTotalRsd]);

  const topCategory = monthlyBreakdown[0] || null;

  const sixMonthSeries = useMemo(() => {
    const totalsByMonth = new Map<string, number>();
    for (const e of expenses) {
      const m = (e.spentAt || '').slice(0, 7);
      if (m) {
        totalsByMonth.set(m, (totalsByMonth.get(m) || 0) + e.amountRsd);
      }
    }
    const anchor = selectedMonth > currentMonth ? selectedMonth : currentMonth;
    const months: { monthKey: string; label: string; total: number }[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      const key = shiftMonthKey(anchor, -i);
      months.push({
        monthKey: key,
        label: formatMonthLabel(key, locale, true),
        total: totalsByMonth.get(key) || 0,
      });
    }
    const maxVal = Math.max(1000, ...months.map((m) => m.total));
    return { months, maxVal };
  }, [expenses, selectedMonth, currentMonth, locale]);

  const donutSegments = useMemo(() => {
    const r = 44;
    const circumference = 2 * Math.PI * r;
    if (monthlyTotalRsd <= 0) return [];
    let offset = 0;
    return monthlyBreakdown.map((item) => {
      const length = (item.total / monthlyTotalRsd) * circumference;
      const seg = {
        ...item,
        dashArray: `${Math.max(2, length)} ${circumference}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [monthlyBreakdown, monthlyTotalRsd]);

  const visibleExpenses = useMemo(
    () => (listScope === 'month' ? monthExpenses : expenses),
    [listScope, monthExpenses, expenses]
  );

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(expAmount.replace(',', '.'));
    if (!expTitle.trim() || !parsedAmount || parsedAmount <= 0) return;

    let finalCategory = expCategory;
    if (expCategory === OTHER_SENTINEL) {
      const added = handleAddCustomCategory(customCategoryInput);
      finalCategory = added || (isSr ? 'Ostalo' : 'Other');
      if (!added) {
        // Also add fallback "Ostalo" if user didn't type a custom name
        if (!categories.includes(finalCategory)) {
          setCategories((prev) => [...prev, finalCategory]);
        }
      }
    }

    const safeDate = expDate && expDate.length >= 10 ? expDate : getTodayDateKey();
    setExpSaving(true);
    try {
      await onAddExpense({
        title: expTitle.trim().slice(0, 120),
        category: finalCategory.slice(0, 60),
        amountRsd: Math.round(parsedAmount),
        spentAt: safeDate,
      });
      setExpTitle('');
      setExpAmount('');
      setSelectedMonth(safeDate.slice(0, 7));
    } finally {
      setExpSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-5">
      {/* Header + Month Picker */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Wallet className="h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {t.license.expensesTitle}
            </h2>
            <p className="text-xs text-[#5C6B63]">{t.license.expensesSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedMonth((prev) => shiftMonthKey(prev, -1))}
            aria-label={extra.expensesUi.prevMonthAria}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <input
            type="month"
            aria-label={extra.expensesUi.monthLabel}
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) setSelectedMonth(e.target.value);
            }}
            className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19]"
          />
          <button
            type="button"
            onClick={() => setSelectedMonth((prev) => shiftMonthKey(prev, 1))}
            aria-label={extra.expensesUi.nextMonthAria}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {selectedMonth !== currentMonth && (
            <button
              type="button"
              onClick={() => setSelectedMonth(currentMonth)}
              className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              {extra.expensesUi.currentMonthBtn}
            </button>
          )}
        </div>
      </div>

      {/* 3-Column Monthly KPI Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <p className="text-[11px] font-medium text-[#5C6B63]">
            {extra.expensesUi.monthlyTotalLabel} · {formatMonthLabel(selectedMonth, locale)}
          </p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#134E3A]">
            {monthlyTotalRsd.toLocaleString(locale)} {t.license.currencyCode}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C6B63] tabular-nums">
            {monthExpenses.length} {extra.expensesUi.itemsCountSuffix}
          </p>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <p className="text-[11px] font-medium text-[#5C6B63]">
            {extra.expensesUi.topCategoryLabel}
          </p>
          <p className="mt-1 text-base font-bold text-[#141E19] truncate">
            {topCategory ? translateExpenseCategory(topCategory.category, lang) : '—'}
          </p>
          <p className="mt-0.5 font-mono text-xs text-[#5C6B63] tabular-nums">
            {topCategory
              ? `${topCategory.total.toLocaleString(locale)} ${t.license.currencyCode} (${topCategory.pct}%)`
              : '0%'}
          </p>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <p className="text-[11px] font-medium text-[#5C6B63]">
            {extra.expensesUi.allTimeTotalLabel}
          </p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#141E19]">
            {totalAllTimeRsd.toLocaleString(locale)} {t.license.currencyCode}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C6B63] tabular-nums">
            {expenses.length} {extra.expensesUi.itemsCountSuffix}
          </p>
        </div>
      </div>

      {/* Expense Charts */}
      <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-bold text-[#141E19]">
            {extra.expensesUi.chartTitle}
          </h3>
          <div className="flex items-center gap-1 rounded-lg bg-[#E4EAE1] p-1 self-start">
            <button
              type="button"
              onClick={() => setChartMode('categories')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                chartMode === 'categories'
                  ? 'bg-white text-[#141E19] shadow-sm'
                  : 'text-[#47554E]'
              }`}
            >
              <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
              {extra.expensesUi.chartModeCategories}
            </button>
            <button
              type="button"
              onClick={() => setChartMode('monthly')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                chartMode === 'monthly'
                  ? 'bg-white text-[#141E19] shadow-sm'
                  : 'text-[#47554E]'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              {extra.expensesUi.chartModeMonthly}
            </button>
          </div>
        </div>

        {chartMode === 'categories' ? (
          monthlyBreakdown.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#5C6B63]">
              {extra.expensesUi.noExpensesInMonth}
            </p>
          ) : (
            <div
              className={`grid grid-cols-1 gap-5 items-center ${
                compact ? '' : 'md:grid-cols-12'
              }`}
            >
              <div className={`flex justify-center ${compact ? '' : 'md:col-span-4'}`}>
                <div className="relative h-36 w-36">
                  <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#E2E8DF"
                      strokeWidth="16"
                    />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.category}
                        cx="60"
                        cy="60"
                        r="44"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={seg.dashArray}
                        strokeDashoffset={seg.dashOffset}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                    <span className="text-[10px] font-medium text-[#5C6B63]">
                      {formatMonthLabel(selectedMonth, locale, true)}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-[#141E19]">
                      {monthlyTotalRsd.toLocaleString(locale)}
                    </span>
                    <span className="text-[10px] text-[#5C6B63]">
                      {t.license.currencyCode}
                    </span>
                  </div>
                </div>
              </div>

              <div className={`space-y-2.5 ${compact ? '' : 'md:col-span-8'}`}>
                {monthlyBreakdown.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 font-medium text-[#141E19]">
                        <span
                          className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        {translateExpenseCategory(item.category, lang)}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#141E19]">
                        {item.total.toLocaleString(locale)} {t.license.currencyCode}{' '}
                        <span className="text-[#5C6B63] font-normal">({item.pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4EAE1]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(4, item.pct)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 420 175"
              className="w-full min-w-[300px] max-h-[210px]"
              role="img"
              aria-label={extra.expensesUi.chartTitle}
            >
              <line x1="16" y1="28" x2="404" y2="28" stroke="#E2E8DF" strokeDasharray="3 3" />
              <line x1="16" y1="80" x2="404" y2="80" stroke="#E2E8DF" strokeDasharray="3 3" />
              <line x1="16" y1="132" x2="404" y2="132" stroke="#CBD5C7" />

              {sixMonthSeries.months.map((m, idx) => {
                const slotW = 388 / 6;
                const barW = 36;
                const x = 16 + idx * slotW + (slotW - barW) / 2;
                const chartHeight = 100;
                const rawH =
                  m.total > 0 ? Math.max(6, (m.total / sixMonthSeries.maxVal) * chartHeight) : 2;
                const y = 132 - rawH;
                const isSelected = m.monthKey === selectedMonth;

                return (
                  <g
                    key={m.monthKey}
                    onClick={() => setSelectedMonth(m.monthKey)}
                    className="cursor-pointer"
                  >
                    <title>
                      {formatMonthLabel(m.monthKey, locale)}: {m.total.toLocaleString(locale)}{' '}
                      {t.license.currencyCode}
                    </title>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={rawH}
                      rx={6}
                      fill={isSelected ? '#134E3A' : m.total > 0 ? '#6B907D' : '#DDE3DA'}
                    />
                    {m.total > 0 && (
                      <text
                        x={x + barW / 2}
                        y={Math.max(14, y - 5)}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isSelected ? '700' : '600'}
                        fill={isSelected ? '#134E3A' : '#47554E'}
                      >
                        {m.total >= 1000
                          ? `${(m.total / 1000).toFixed(m.total % 1000 === 0 ? 0 : 1)}k`
                          : m.total}
                      </text>
                    )}
                    <text
                      x={x + barW / 2}
                      y={154}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={isSelected ? '700' : '500'}
                      fill={isSelected ? '#134E3A' : '#5C6B63'}
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Add Expense Form + Fully Editable Categories */}
      <form
        onSubmit={handleExpenseSubmit}
        className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#47554E]">
              {isSr
                ? 'Tvoje kategorije troškova (svaku možeš obrisati na × ili dodati novu kroz „Ostalo“)'
                : 'Your expense categories (delete any with × or add new via "Other")'}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllCategories}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2 text-[11px] font-semibold text-[#5C6B63] hover:border-[#DC2626]/40 hover:text-[#991B1B]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  {isSr ? 'Obriši sve ponuđene' : 'Clear all'}
                </button>
              )}
              <button
                type="button"
                onClick={handleRestoreDefaultCategories}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {isSr ? 'Vrati podrazumevane' : 'Restore defaults'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = expCategory === cat;
              return (
                <div
                  key={cat}
                  className={`inline-flex min-h-[34px] items-center overflow-hidden rounded-lg border text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#134E3A] bg-[#134E3A] text-white'
                      : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setExpCategory(cat);
                      setCategoryNotice(null);
                    }}
                    className="px-2.5 py-1.5 whitespace-nowrap"
                  >
                    {translateExpenseCategory(cat, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    title={isSr ? `Obriši kategoriju „${cat}“` : `Delete "${cat}"`}
                    aria-label={isSr ? `Obriši kategoriju ${cat}` : `Delete category ${cat}`}
                    className={`inline-flex h-full items-center px-1.5 border-l ${
                      active
                        ? 'border-white/25 text-white/80 hover:bg-white/15 hover:text-white'
                        : 'border-[#EEF2EC] text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                    }`}
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              );
            })}

            {/* Always-available "Ostalo (+ nova kategorija)" option */}
            <button
              type="button"
              onClick={() => {
                setExpCategory(OTHER_SENTINEL);
                setCategoryNotice(null);
              }}
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                expCategory === OTHER_SENTINEL
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-dashed border-[#134E3A]/50 bg-white text-[#134E3A] hover:bg-[#EEF2EC]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Ostalo / Nova kategorija' : 'Other / New category'}
            </button>
          </div>

          {expCategory === OTHER_SENTINEL && (
            <div className="flex flex-col gap-2 rounded-xl border border-[#134E3A]/30 bg-white p-2.5 sm:flex-row sm:items-center">
              <input
                type="text"
                value={customCategoryInput}
                onChange={(e) => setCustomCategoryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomCategory();
                  }
                }}
                placeholder={
                  isSr
                    ? 'Upiši novu kategoriju (npr. Kotizacija, Čamac, Prenoćište, Dnevna dozvola)...'
                    : 'Type new category (e.g. Entry fee, Boat, Accommodation)...'
                }
                className="min-h-[38px] flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              />
              <button
                type="button"
                disabled={!customCategoryInput.trim()}
                onClick={() => handleAddCustomCategory()}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? 'Dodaj u kategorije' : 'Add category'}
              </button>
            </div>
          )}

          {categoryNotice && (
            <p className="text-[11px] font-medium text-[#134E3A]">{categoryNotice}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="exp-title" className="block text-xs font-semibold text-[#47554E]">
              {t.license.expenseItemLabel}
            </label>
            <input
              id="exp-title"
              type="text"
              required
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder={t.license.expenseItemPlaceholder}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="exp-date" className="block text-xs font-semibold text-[#47554E]">
              {extra.expensesUi.dateLabel}
            </label>
            <input
              id="exp-date"
              type="date"
              required
              value={expDate}
              onChange={(e) => setExpDate(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-medium text-[#141E19]"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="exp-amount" className="block text-xs font-semibold text-[#47554E]">
              {t.license.expenseAmountPlaceholder} ({t.license.currencyCode})
            </label>
            <input
              id="exp-amount"
              type="number"
              min="1"
              required
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder={t.license.expenseAmountPlaceholder}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={expSaving}
            className="min-h-[44px] w-full sm:w-auto rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
          >
            {expSaving ? t.license.addingExpense : t.license.addExpense}
          </button>
        </div>
      </form>

      {/* Expense List + Scope Switch */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#EEF2EC] p-1">
            <button
              type="button"
              onClick={() => setListScope('month')}
              className={`min-h-[32px] rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                listScope === 'month' ? 'bg-white text-[#141E19] shadow-sm' : 'text-[#47554E]'
              }`}
            >
              {extra.expensesUi.filterMonthOnly} ({monthExpenses.length})
            </button>
            <button
              type="button"
              onClick={() => setListScope('all')}
              className={`min-h-[32px] rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                listScope === 'all' ? 'bg-white text-[#141E19] shadow-sm' : 'text-[#47554E]'
              }`}
            >
              {extra.expensesUi.filterAllMonths} ({expenses.length})
            </button>
          </div>
        </div>

        {visibleExpenses.length === 0 ? (
          <p className="text-xs text-[#5C6B63]">
            {listScope === 'month' && expenses.length > 0
              ? extra.expensesUi.noExpensesInMonth
              : t.license.noExpensesEmpty}
          </p>
        ) : (
          <div className="divide-y divide-[#EEF2EC]">
            {visibleExpenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#141E19] truncate">{exp.title}</p>
                  <p className="flex items-center gap-1.5 text-[#5C6B63]">
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-sm"
                      style={{ backgroundColor: getCategoryColor(exp.category) }}
                      aria-hidden="true"
                    />
                    <span>{translateExpenseCategory(exp.category, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{exp.spentAt}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono font-bold tabular-nums text-[#141E19]">
                    {exp.amountRsd.toLocaleString(locale)} {t.license.currencyCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(exp.id)}
                    aria-label={exp.title}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
