import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Code2,
  Edit3,
  FolderKanban,
  Globe,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Product, ProductImageMeta, ProductSeo } from '../../types';
import { formatToman, slugifyPersian, toPersianDigits } from '../../utils/persian';
import { ZoodexIcon, ZoodexMaskIcon } from '../ui/ZoodexIcon';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';
import { CustomSelect } from '../ui/CustomSelect';
import { FormattedNumberInput } from '../ui/FormattedNumberInput';
import { WebpImageUploader } from '../ui/WebpImageUploader';

function buildAutoSeo(name: string, desc: string, storeName: string): ProductSeo {
  const cleanName = name.trim() || 'غذای ویژه مکینه';
  const cleanDesc =
    desc.trim() ||
    `سفارش آنلاین ${cleanName} با مواد اولیه تازه و ارسال داغ از ${storeName}.`;
  return {
    slug: slugifyPersian(cleanName) || 'item',
    metaTitle: `${cleanName} | سفارش آنلاین ${storeName}`.slice(0, 65),
    metaDescription: `${cleanDesc} — سفارش اینترنتی با تخفیف ویژه و پیگیری لحظه‌ای در ${storeName}.`.slice(
      0,
      158
    ),
    imageAlt: `تصویر ${cleanName} - ${storeName}`,
    keywords: [cleanName, 'سفارش آنلاین فست فود', storeName],
  };
}

function calcSeoScore(
  seo: ProductSeo,
  imageMeta?: ProductImageMeta,
  image?: string
): { score: number; checks: { label: string; ok: boolean }[] } {
  const checks = [
    { label: 'آدرس یکتا (Slug)', ok: seo.slug.trim().length >= 3 },
    {
      label: 'عنوان سئو (۲۰ تا ۶۵ کاراکتر)',
      ok: seo.metaTitle.trim().length >= 20 && seo.metaTitle.trim().length <= 68,
    },
    {
      label: 'توضیحات متا (۵۰ تا ۱۶۰ کاراکتر)',
      ok: seo.metaDescription.trim().length >= 50 && seo.metaDescription.trim().length <= 165,
    },
    { label: 'متن جایگزین تصویر (Alt)', ok: seo.imageAlt.trim().length >= 6 },
    {
      label: 'تصویر بهینه WebP',
      ok: imageMeta?.format === 'webp' || Boolean(image?.startsWith('data:image/webp')),
    },
  ];
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  return { score, checks };
}

export const MenuManager: React.FC = () => {
  const {
    settings,
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
    pushToast,
  } = useApp();

  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Food Add / Edit Sheet state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[1]?.id ?? categories[0]?.id ?? '');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(390000);
  const [originalPrice, setOriginalPrice] = useState(0);
  const [costPrice, setCostPrice] = useState(210000);
  const [prepMinutes, setPrepMinutes] = useState(25);
  const [available, setAvailable] = useState(true);
  const [isNew, setIsNew] = useState(true);
  const [isPopular, setIsPopular] = useState(false);
  const [isFlashDeal, setIsFlashDeal] = useState(false);
  const [image, setImage] = useState('/images/menu/pizza-special.jpg');
  const [imageMeta, setImageMeta] = useState<ProductImageMeta | undefined>(undefined);

  // SEO fields
  const [seoSlug, setSeoSlug] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');
  const [seoAlt, setSeoAlt] = useState('');
  const [seoKeywordsText, setSeoKeywordsText] = useState('');
  const [seoTouched, setSeoTouched] = useState(false);
  const [showSchema, setShowSchema] = useState(false);

  // Category CRUD Sheet state
  const [catSheetOpen, setCatSheetOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null);
  const [fallbackCatId, setFallbackCatId] = useState<string>('');

  const openNewProductSheet = () => {
    setEditingId(null);
    setName('');
    setCategoryId(
      selectedCat !== 'all' ? selectedCat : categories[1]?.id ?? categories[0]?.id ?? ''
    );
    setDescription('');
    setPrice(390000);
    setOriginalPrice(0);
    setCostPrice(210000);
    setPrepMinutes(25);
    setAvailable(true);
    setIsNew(true);
    setIsPopular(false);
    setIsFlashDeal(false);
    setImage('/images/menu/pizza-special.jpg');
    setImageMeta(undefined);
    setSeoSlug('');
    setSeoTitle('');
    setSeoDesc('');
    setSeoAlt('');
    setSeoKeywordsText('');
    setSeoTouched(false);
    setShowSchema(false);
    setEditorOpen(true);
  };

  const openEditProductSheet = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setCategoryId(p.categoryId);
    setDescription(p.description);
    setPrice(p.price);
    setOriginalPrice(p.originalPrice ?? 0);
    setCostPrice(p.costPrice);
    setPrepMinutes(p.prepMinutes ?? 25);
    setAvailable(p.available);
    setIsNew(Boolean(p.isNew));
    setIsPopular(Boolean(p.isPopular));
    setIsFlashDeal(Boolean(p.isFlashDeal));
    setImage(p.image);
    setImageMeta(p.imageMeta);
    const seo = p.seo ?? buildAutoSeo(p.name, p.description, settings.name);
    setSeoSlug(seo.slug);
    setSeoTitle(seo.metaTitle);
    setSeoDesc(seo.metaDescription);
    setSeoAlt(seo.imageAlt);
    setSeoKeywordsText(seo.keywords.join('، '));
    setSeoTouched(true);
    setShowSchema(false);
    setEditorOpen(true);
  };

  const handleNameChange = (nextName: string) => {
    setName(nextName);
    if (!seoTouched) {
      const auto = buildAutoSeo(nextName, description, settings.name);
      setSeoSlug(auto.slug);
      setSeoTitle(auto.metaTitle);
      setSeoDesc(auto.metaDescription);
      setSeoAlt(auto.imageAlt);
      setSeoKeywordsText(auto.keywords.join('، '));
    }
  };

  const handleDescChange = (nextDesc: string) => {
    setDescription(nextDesc);
    if (!seoTouched) {
      const auto = buildAutoSeo(name, nextDesc, settings.name);
      setSeoDesc(auto.metaDescription);
    }
  };

  const regenerateSeo = () => {
    const auto = buildAutoSeo(name, description, settings.name);
    setSeoSlug(auto.slug);
    setSeoTitle(auto.metaTitle);
    setSeoDesc(auto.metaDescription);
    setSeoAlt(auto.imageAlt);
    setSeoKeywordsText(auto.keywords.join('، '));
    setSeoTouched(false);
    pushToast({ title: 'تگ‌های سئو به‌صورت هوشمند تولید شدند', variant: 'info' });
  };

  const currentSeoObject: ProductSeo = useMemo(() => {
    const fallback = buildAutoSeo(name, description, settings.name);
    return {
      slug: seoSlug.trim() || fallback.slug,
      metaTitle: seoTitle.trim() || fallback.metaTitle,
      metaDescription: seoDesc.trim() || fallback.metaDescription,
      imageAlt: seoAlt.trim() || fallback.imageAlt,
      keywords: seoKeywordsText
        .split(/[،,]/)
        .map((k) => k.trim())
        .filter(Boolean),
    };
  }, [name, description, settings.name, seoSlug, seoTitle, seoDesc, seoAlt, seoKeywordsText]);

  const seoAudit = useMemo(
    () => calcSeoScore(currentSeoObject, imageMeta, image),
    [currentSeoObject, imageMeta, image]
  );

  const visibleProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCat !== 'all' && p.categoryId !== selectedCat) return false;
      if (search.trim()) {
        return p.name.toLowerCase().includes(search.trim().toLowerCase());
      }
      return true;
    });
  }, [products, selectedCat, search]);

  const availableCount = products.filter((p) => p.available).length;
  const unavailableCount = products.length - availableCount;

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload: Omit<Product, 'id'> = {
      name: name.trim(),
      categoryId: categoryId || categories[0]?.id || 'pizza-full',
      description: description.trim() || 'تهیه‌شده از مواد اولیه تازه روز',
      image,
      imageMeta,
      seo: currentSeoObject,
      price: Number(price),
      originalPrice: originalPrice > price ? Number(originalPrice) : undefined,
      costPrice: Number(costPrice),
      available,
      isNew,
      isPopular,
      isFlashDeal,
      flashDealRemaining: isFlashDeal ? 8 : undefined,
      prepMinutes: Math.max(5, Number(prepMinutes) || 25),
    };

    if (editingId) {
      updateProduct(editingId, payload);
      pushToast({ title: `تغییرات و سئو «${payload.name}» ذخیره شد`, variant: 'success' });
    } else {
      addProduct(payload);
    }
    setEditorOpen(false);
  };

  const profitPreview = Math.max(0, price - costPrice);
  const marginPreview = price > 0 ? Math.round((profitPreview / price) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Quick Status Bar: Stock Summary + Search + Category Manager + Add Food */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex h-11 flex-1 items-center gap-2 rounded-2xl bg-[#F8F9FA] px-3 ring-1 ring-[#E3E6F3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#3A4BA8]">
          <ZoodexMaskIcon name="search-gray.svg" color="#C7C5D0" size="1.3rem" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی سریع غذا برای تغییر قیمت، وضعیت موجودی یا سئو..."
            className="flex-1 bg-transparent text-xs text-[#1B1B21] placeholder:text-[#767680] focus:outline-none sm:text-sm"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="پاک کردن">
              <ZoodexIcon name="close.svg" className="h-4 w-4 opacity-60" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
          <button
            type="button"
            onClick={() => setCatSheetOpen(true)}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-[#DCE1F6] bg-[#EFF2FF] px-3.5 text-xs font-bold text-[#00105B] hover:bg-[#DEE0FF] sm:text-sm"
          >
            <FolderKanban className="h-4 w-4 text-[#3A4BA8]" />
            <span>مدیریت دسته‌بندی‌ها</span>
          </button>

          <button
            type="button"
            onClick={openNewProductSheet}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#3A4BA8] px-4 text-xs font-bold text-white hover:bg-[#2C3D9A] sm:text-sm"
          >
            <ZoodexIcon name="plus.svg" className="to-white-filter h-3.5 w-3.5" />
            <span>افزودن غذای جدید</span>
          </button>
        </div>
      </div>

      {/* Quick Inventory Health Pills + Category Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F6FB] px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl bg-white px-2.5 py-1 font-bold text-[#1B1B21]">
            کل منو: {toPersianDigits(products.length)} غذا
          </span>
          <span className="rounded-xl bg-[#D4FFDC] px-2.5 py-1 font-bold text-[#002204]">
            موجود: {toPersianDigits(availableCount)}
          </span>
          {unavailableCount > 0 && (
            <span className="rounded-xl bg-[#FFDAD6] px-2.5 py-1 font-bold text-[#BA1A20]">
              ناموجود: {toPersianDigits(unavailableCount)}
            </span>
          )}
        </div>
        <span className="text-[11px] text-[#767680]">
          تغییر موجودی و قیمت بلافاصله در سایت و اپ اعمال می‌شود
        </span>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 hide-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`h-9 shrink-0 rounded-xl px-3.5 text-xs font-medium transition-colors ${
            selectedCat === 'all'
              ? 'bg-[#00105B] font-bold text-white'
              : 'bg-[#EFF1F8] text-[#1B1B21] hover:bg-[#DEE0FF]'
          }`}
        >
          همه ({toPersianDigits(products.length)})
        </button>
        {categories.map((c) => {
          const count = products.filter((p) => p.categoryId === c.id).length;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCat(c.id)}
              className={`h-9 shrink-0 rounded-xl px-3.5 text-xs font-medium transition-colors ${
                selectedCat === c.id
                  ? 'bg-[#00105B] font-bold text-white'
                  : 'bg-[#EFF1F8] text-[#1B1B21] hover:bg-[#DEE0FF]'
              }`}
            >
              {c.name} ({toPersianDigits(count)})
            </button>
          );
        })}
      </div>

      {/* Product Cards with 1-Tap Stock Toggle, Thousand-Separated Price Input & SEO Badge */}
      <div className="divide-y divide-[#EAEDEF] rounded-2xl border border-[#E3E6F3] bg-white px-3.5">
        {visibleProducts.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#767680]">
            هیچ غذایی با این فیلتر یافت نشد.
          </div>
        ) : (
          visibleProducts.map((p) => {
            const cat = categories.find((c) => c.id === p.categoryId);
            const margin = p.price > 0 ? Math.round(((p.price - p.costPrice) / p.price) * 100) : 0;
            const seoSummary = calcSeoScore(
              p.seo ?? buildAutoSeo(p.name, p.description, settings.name),
              p.imageMeta,
              p.image
            );

            return (
              <div key={p.id} className="space-y-3 py-4">
                {/* Top Row: Photo + Name + SEO/WebP Badges + Prominent 1-Tap Availability Toggle */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl sm:h-[74px] sm:w-[74px]">
                      <img
                        src={p.image}
                        alt={p.seo?.imageAlt || p.name}
                        className={`h-full w-full object-cover ${
                          !p.available ? 'opacity-45 grayscale' : ''
                        }`}
                      />
                      {(p.imageMeta?.format === 'webp' || p.image.startsWith('data:image/webp')) && (
                        <span className="absolute right-1 bottom-1 rounded bg-black/70 px-1 py-0.5 text-[8px] font-bold text-white">
                          WebP
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-[#1B1B21]">{p.name}</span>
                        {!p.available && (
                          <span className="rounded-md bg-[#FFDAD6] px-1.5 py-0.5 text-[10px] font-bold text-[#BA1A20]">
                            ناموجود در منو
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#767680]">
                        <span className="rounded-full bg-[#F5F6FB] px-2 py-0.5 font-medium text-[#46464F]">
                          {cat?.name ?? 'بدون دسته'}
                        </span>
                        <span className="rounded-full bg-[#D4FFDC] px-2 py-0.5 font-bold text-[#002204]">
                          سود {toPersianDigits(margin)}٪
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
                            seoSummary.score >= 80
                              ? 'bg-[#EFF2FF] text-[#3A4BA8]'
                              : 'bg-[#FFF4D1] text-[#8A5A00]'
                          }`}
                        >
                          <Globe className="h-3 w-3" />
                          سئو {toPersianDigits(seoSummary.score)}٪
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Prominent 1-Tap Availability Switch Button */}
                  <button
                    type="button"
                    onClick={() => {
                      updateProduct(p.id, { available: !p.available });
                      pushToast({
                        title: !p.available
                          ? `«${p.name}» مجدداً موجود شد`
                          : `«${p.name}» ناموجود شد`,
                        variant: !p.available ? 'success' : 'warning',
                      });
                    }}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-2xl px-3.5 text-xs font-bold transition-all ${
                      p.available
                        ? 'bg-[#D4FFDC] text-[#002204] ring-1 ring-[#A6F4C5] hover:bg-[#BCF0B4]'
                        : 'bg-[#FFDAD6] text-[#BA1A20] ring-1 ring-[#FFB3AC] hover:bg-[#FFC7C1]'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        p.available ? 'bg-[#16A34A]' : 'bg-[#BA1A20]'
                      }`}
                    />
                    <span>{p.available ? 'موجود' : 'ناموجود'}</span>
                  </button>
                </div>

                {/* Optional Variant-Level 1-Tap Stock Toggles */}
                {p.variants && p.variants.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-[#767680]">تنوع‌ها:</span>
                    {p.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() =>
                          updateProduct(p.id, {
                            variants: p.variants?.map((item) =>
                              item.id === v.id ? { ...item, available: !item.available } : item
                            ),
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 font-medium transition-colors ${
                          v.available
                            ? 'bg-[#F5F6FB] text-[#1B1B21] hover:bg-[#EFF2FF]'
                            : 'bg-[#FFEDEB] text-[#BA1A20] line-through'
                        }`}
                      >
                        <span>{v.label}</span>
                        <span className="text-[10px] opacity-75">
                          ({formatToman(v.price, false)})
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Bottom Row: Thousand-Separated Price Editor + Edit/SEO + Delete */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F6FB] px-3 py-2.5">
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <span className="shrink-0 text-xs font-medium text-[#767680]">قیمت فروش:</span>
                    <FormattedNumberInput
                      size="sm"
                      ariaLabel={`قیمت ${p.name}`}
                      value={p.price}
                      suffix="تومان"
                      onChange={(val) => updateProduct(p.id, { price: Math.max(0, val) })}
                      className="w-40 bg-white sm:w-44"
                    />
                    <span className="hidden text-[11px] text-[#767680] md:inline">
                      بهای تمام‌شده: <strong>{formatToman(p.costPrice)}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditProductSheet(p)}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-white px-3 text-xs font-semibold text-[#3A4BA8] ring-1 ring-[#DCE1F6] hover:bg-[#EFF2FF]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>ویرایش و سئو</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label="حذف غذا"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white hover:bg-[#FFEDEB]"
                    >
                      <ZoodexIcon name="trash.svg" className="h-4 w-4 opacity-70" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ===================== CATEGORY CRUD SHEET ===================== */}
      <AdaptiveSheet
        open={catSheetOpen}
        onClose={() => {
          setCatSheetOpen(false);
          setEditingCatId(null);
          setDeletingCatId(null);
        }}
        title="مدیریت دسته‌بندی‌های منو"
      >
        <div className="space-y-4">
          {/* Add New Category */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCatName.trim()) return;
              addCategory(newCatName.trim());
              setNewCatName('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="نام دسته‌بندی جدید (مثلاً ساندویچ دهه ۶۰)..."
              className="h-11 flex-1 rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3.5 text-xs focus:border-[#3A4BA8] focus:bg-white sm:text-sm"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-2xl bg-[#3A4BA8] px-4 text-xs font-bold text-white hover:bg-[#2C3D9A]"
            >
              افزودن
            </button>
          </form>

          {/* Existing Categories List */}
          <div className="divide-y divide-[#EAEDEF] rounded-2xl border border-[#E3E6F3] bg-white px-3">
            {categories.map((cat, idx) => {
              const itemCount = products.filter((p) => p.categoryId === cat.id).length;
              const isEditing = editingCatId === cat.id;
              const isDeleting = deletingCatId === cat.id;
              const otherCategories = categories.filter((c) => c.id !== cat.id);

              return (
                <div key={cat.id} className="space-y-2 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveCategory(cat.id, 'up')}
                          aria-label="انتقال به بالا"
                          className="rounded p-0.5 text-[#767680] hover:bg-[#F5F6FB] disabled:opacity-25"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1}
                          onClick={() => moveCategory(cat.id, 'down')}
                          aria-label="انتقال به پایین"
                          className="rounded p-0.5 text-[#767680] hover:bg-[#F5F6FB] disabled:opacity-25"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {isEditing ? (
                        <div className="flex flex-1 items-center gap-1.5">
                          <input
                            type="text"
                            value={editingCatName}
                            onChange={(e) => setEditingCatName(e.target.value)}
                            className="h-9 flex-1 rounded-xl border border-[#3A4BA8] bg-white px-2.5 text-xs font-bold"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => {
                              updateCategory(cat.id, editingCatName);
                              setEditingCatId(null);
                            }}
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#43A047] text-white"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#1B1B21]">
                            {cat.name}
                          </div>
                          <div className="text-[11px] text-[#767680]">
                            {toPersianDigits(itemCount)} غذا • اسلاگ: /{cat.slug}
                          </div>
                        </div>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setEditingCatName(cat.name);
                            setDeletingCatId(null);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#F5F6FB] px-2.5 text-[11px] font-semibold text-[#3A4BA8] hover:bg-[#EFF2FF]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>تغییر نام</span>
                        </button>
                        <button
                          type="button"
                          disabled={categories.length <= 1}
                          onClick={() => {
                            if (itemCount === 0) {
                              deleteCategory(cat.id);
                            } else {
                              setDeletingCatId(cat.id);
                              setFallbackCatId(otherCategories[0]?.id ?? '');
                            }
                          }}
                          aria-label={`حذف ${cat.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFEDEB] text-[#BA1A20] hover:bg-[#FFDAD6] disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Safe Reassignment Panel when deleting a non-empty category */}
                  {isDeleting && otherCategories.length > 0 && (
                    <div className="space-y-2 rounded-2xl bg-[#FFEDEB] p-3 text-xs">
                      <p className="font-semibold text-[#7A0A0D]">
                        این دسته دارای {toPersianDigits(itemCount)} غذا است. قبل از حذف، غذاها به
                        کدام دسته‌بندی منتقل شوند؟
                      </p>
                      <CustomSelect
                        size="sm"
                        value={fallbackCatId}
                        onChange={setFallbackCatId}
                        options={otherCategories.map((o) => ({ value: o.id, label: o.name }))}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            deleteCategory(cat.id, fallbackCatId);
                            if (selectedCat === cat.id) setSelectedCat('all');
                            setDeletingCatId(null);
                          }}
                          className="h-9 rounded-xl bg-[#BA1A20] font-bold text-white"
                        >
                          انتقال و حذف دسته‌بندی
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCatId(null)}
                          className="h-9 rounded-xl bg-white font-semibold text-[#46464F]"
                        >
                          انصراف
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </AdaptiveSheet>

      {/* ===================== ADD / EDIT FOOD + WEBP + SEO SHEET ===================== */}
      <AdaptiveSheet
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? `ویرایش و سئو «${name}»` : 'افزودن غذای جدید سئوشده به منو'}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          {/* Basic Info */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">نام غذا</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="مثلاً ساندویچ بندری ویژه دهه ۶۰"
                className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3.5 text-sm focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">دسته‌بندی منو</label>
                <CustomSelect
                  ariaLabel="دسته‌بندی منو"
                  value={categoryId}
                  onChange={setCategoryId}
                  options={categories.map((c) => ({ value: c.id, label: c.name }))}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                  زمان تقریبی آماده‌سازی
                </label>
                <FormattedNumberInput
                  ariaLabel="زمان آماده‌سازی"
                  min={5}
                  max={120}
                  value={prepMinutes}
                  onChange={setPrepMinutes}
                  suffix="دقیقه"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                توضیحات مواد اولیه
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => handleDescChange(e.target.value)}
                placeholder="نان بولکی تازه، گوشت گوساله، پنیر چدار، سس دست‌ساز دهه ۶۰..."
                className="w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] p-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
          </div>

          {/* WebP Image Uploader with Strict Dimension Validation */}
          <WebpImageUploader
            value={image}
            imageMeta={imageMeta}
            onChange={(url, meta) => {
              setImage(url);
              setImageMeta(meta);
            }}
          />

          {/* Pricing Section (Thousand Separators!) */}
          <div className="space-y-3 rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] p-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                  قیمت فروش (تومان)
                </label>
                <FormattedNumberInput
                  ariaLabel="قیمت فروش"
                  value={price}
                  onChange={setPrice}
                  suffix="تومان"
                  className="bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                  بهای تمام‌شده (تومان)
                </label>
                <FormattedNumberInput
                  ariaLabel="بهای تمام‌شده"
                  value={costPrice}
                  onChange={setCostPrice}
                  suffix="تومان"
                  className="bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                  قیمت قبل از تخفیف (اختیاری)
                </label>
                <FormattedNumberInput
                  ariaLabel="قیمت قبل از تخفیف"
                  value={originalPrice}
                  onChange={setOriginalPrice}
                  suffix="تومان"
                  className="bg-white"
                />
              </div>

              <div className="flex flex-col justify-center rounded-2xl bg-white px-3 py-2 ring-1 ring-[#E3E6F3]">
                <span className="text-[11px] text-[#767680]">سود خالص هر پرس:</span>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#067647]">
                    {formatToman(profitPreview)}
                  </span>
                  <span className="rounded-full bg-[#D4FFDC] px-2 py-0.5 text-[10px] font-bold text-[#002204]">
                    حاشیه {toPersianDigits(marginPreview)}٪
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Status Flags */}
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              {[
                { label: 'موجود در منو', checked: available, toggle: () => setAvailable((v) => !v) },
                { label: 'برچسب جدید', checked: isNew, toggle: () => setIsNew((v) => !v) },
                { label: 'پرفروش', checked: isPopular, toggle: () => setIsPopular((v) => !v) },
                {
                  label: 'نمایش در ضیافت مکینه',
                  checked: isFlashDeal,
                  toggle: () => setIsFlashDeal((v) => !v),
                },
              ].map((flag) => (
                <button
                  key={flag.label}
                  type="button"
                  onClick={flag.toggle}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    flag.checked
                      ? 'bg-[#00105B] text-white'
                      : 'bg-white text-[#46464F] ring-1 ring-[#E3E6F3]'
                  }`}
                >
                  <Check className={`h-3 w-3 ${flag.checked ? 'opacity-100' : 'opacity-25'}`} />
                  <span>{flag.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ===================== SEO ENGINE SECTION ===================== */}
          <div className="space-y-3 rounded-2xl border border-[#DCE1F6] bg-[#F5F7FF] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#3A4BA8] text-white">
                  <Search className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#00105B]">
                    تنظیمات سئو (SEO) و نمایش در گوگل
                  </div>
                  <div className="text-[10px] text-[#46464F]">
                    امتیاز سئو این محصول:{' '}
                    <strong className="text-[#067647]">{toPersianDigits(seoAudit.score)}٪</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={regenerateSeo}
                className="inline-flex h-8 items-center gap-1 rounded-xl bg-white px-2.5 text-[11px] font-bold text-[#3A4BA8] ring-1 ring-[#BAC3FF] hover:bg-[#EFF2FF]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>تولید هوشمند سئو</span>
              </button>
            </div>

            {/* Live Google SERP Preview */}
            <div className="rounded-2xl border border-[#E3E6F3] bg-white p-3 text-right">
              <div className="flex items-center gap-1.5 text-[10px] text-[#46464F]">
                <Globe className="h-3.5 w-3.5 text-[#3A4BA8]" />
                <span className="truncate font-medium">
                  makineh60.ir › menu › {currentSeoObject.slug}
                </span>
              </div>
              <div className="mt-1 truncate text-sm font-bold text-[#1A0DAB]">
                {currentSeoObject.metaTitle}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#067647]">
                ★ {toPersianDigits(settings.rating)} • {formatToman(price)} •{' '}
                {available ? 'موجود در منو' : 'ناموجود'}
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#4D5156]">
                {currentSeoObject.metaDescription}
              </p>
            </div>

            {/* Editable SEO Fields */}
            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <label className="font-bold text-[#1B1B21]">آدرس اینترنتی صفحه (URL Slug)</label>
                  <span className="text-[#767680]">/menu/{currentSeoObject.slug}</span>
                </div>
                <input
                  type="text"
                  value={seoSlug}
                  onChange={(e) => {
                    setSeoTouched(true);
                    setSeoSlug(e.target.value);
                  }}
                  placeholder="پیتزا-فیلتو-ایتالیایی"
                  className="h-10 w-full rounded-xl border border-[#DCE1F6] bg-white px-3 text-xs"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <label className="font-bold text-[#1B1B21]">عنوان سئو (Meta Title)</label>
                  <span
                    className={
                      currentSeoObject.metaTitle.length > 65 ? 'text-[#BA1A20]' : 'text-[#067647]'
                    }
                  >
                    {toPersianDigits(currentSeoObject.metaTitle.length)} / ۶۵ کاراکتر
                  </span>
                </div>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => {
                    setSeoTouched(true);
                    setSeoTitle(e.target.value);
                  }}
                  className="h-10 w-full rounded-xl border border-[#DCE1F6] bg-white px-3 text-xs"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <label className="font-bold text-[#1B1B21]">توضیحات متا (Meta Description)</label>
                  <span
                    className={
                      currentSeoObject.metaDescription.length > 160
                        ? 'text-[#BA1A20]'
                        : 'text-[#067647]'
                    }
                  >
                    {toPersianDigits(currentSeoObject.metaDescription.length)} / ۱۶۰ کاراکتر
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={seoDesc}
                  onChange={(e) => {
                    setSeoTouched(true);
                    setSeoDesc(e.target.value);
                  }}
                  className="w-full rounded-xl border border-[#DCE1F6] bg-white p-2.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#1B1B21]">
                    متن جایگزین تصویر (Image Alt)
                  </label>
                  <input
                    type="text"
                    value={seoAlt}
                    onChange={(e) => {
                      setSeoTouched(true);
                      setSeoAlt(e.target.value);
                    }}
                    className="h-10 w-full rounded-xl border border-[#DCE1F6] bg-white px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#1B1B21]">
                    کلمات کلیدی (با ویرگول جدا کنید)
                  </label>
                  <input
                    type="text"
                    value={seoKeywordsText}
                    onChange={(e) => {
                      setSeoTouched(true);
                      setSeoKeywordsText(e.target.value);
                    }}
                    placeholder="پیتزا تنوری، فست فود، مکینه"
                    className="h-10 w-full rounded-xl border border-[#DCE1F6] bg-white px-3 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* SEO Checklist Chips & JSON-LD Preview Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {seoAudit.checks.map((c) => (
                  <span
                    key={c.label}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                      c.ok ? 'bg-[#D4FFDC] text-[#002204]' : 'bg-[#FFDAD6] text-[#BA1A20]'
                    }`}
                  >
                    {c.ok ? '✓' : '•'} {c.label}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowSchema((s) => !s)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3A4BA8] hover:underline"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>{showSchema ? 'بستن Schema' : 'پیش‌نمایش JSON-LD'}</span>
              </button>
            </div>

            {showSchema && (
              <pre className="is-ltr max-h-40 overflow-auto rounded-xl bg-[#0B1221] p-3 text-left text-[10px] text-[#E2E8F0]">
                {JSON.stringify(
                  {
                    '@context': 'https://schema.org',
                    '@type': 'MenuItem',
                    name: name || 'غذای جدید',
                    description: currentSeoObject.metaDescription,
                    image: image.startsWith('data:') ? '[optimized-webp-800x800]' : image,
                    offers: {
                      '@type': 'Offer',
                      priceCurrency: 'IRR',
                      price: price * 10,
                      availability: available
                        ? 'https://schema.org/InStock'
                        : 'https://schema.org/OutOfStock',
                    },
                  },
                  null,
                  2
                )}
              </pre>
            )}
          </div>

          <button
            type="submit"
            className="h-12 w-full rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
          >
            {editingId ? 'ذخیره تغییرات محصول و سئو' : 'ثبت و افزودن غذای سئوشده به منو'}
          </button>
        </form>
      </AdaptiveSheet>
    </div>
  );
};
