'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CHECKOUT_PATH } from '../lib/routes';
import { useApp } from '../context/AppContext';
import { CART_MAX_QUANTITY } from '../api/cart';
import {
  ArrowLeft,
  Star,
  Heart,
  BellRing,
  Check,
  ChevronDown,
  ChevronUp,
  Package,
  ShieldCheck,
  Truck,
  Sparkles,
  Play,
  Share2,
  Copy,
  Layers,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
} from 'lucide-react';
import { WishlistGiftIcon } from './WishlistGiftIcon';
import { CategoryProductSlider } from './CategoryProductSlider';
import { ProductImage } from './ProductImage';
import { ImageLightbox } from './ImageLightbox';
import { ProductReviews } from './ProductReviews';
import { formatPrice } from '../lib/format';

export const ProductPage: React.FC = () => {
  const {
    selectedProductModal,
    setActiveTab,
    addToCart,
    cart,
    updateCartQuantity,
    toggleFavorite,
    isFavorite,
    toggleWishlist,
    isWishlisted,
    toggleWaitlist,
    isWaitlisted,
    products,
    showToast,
    productStatus,
    reloadProduct,
  } = useApp();

  const product = selectedProductModal;

  const router = useRouter();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const closeLightbox = useCallback(() => setIsLightboxOpen(false), []);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  // Accordions open/close state
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({
    contents: true,
    specs: true,
    brand: false,
    delivery: false,
  });

  // Scroll to top on product change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product) {
      setActiveImageIndex(0);
    }
  }, [product?.id]);

  // Превью из списка показываем сразу; заглушки — только если товара ещё (или вообще) нет.
  if (!product && productStatus === 'loading') {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2" aria-busy="true">
        <div className="aspect-[3/4] animate-pulse rounded-3xl bg-slate-200/70" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded-lg bg-slate-200/70" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200/70" />
          <div className="h-10 w-1/2 animate-pulse rounded-lg bg-slate-200/70" />
          <div className="h-24 animate-pulse rounded-xl bg-slate-200/70" />
        </div>
      </div>
    );
  }

  if (!product) {
    const failed = productStatus === 'error';
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="mb-2 text-xl font-bold text-slate-900">
          {failed ? 'Не удалось загрузить товар' : 'Товар не найден'}
        </h2>
        <p className="mb-6 text-xs text-slate-500">
          {failed ? 'Проверьте подключение и попробуйте ещё раз.' : 'Возможно, он снят с продажи.'}
        </p>
        <div className="flex justify-center gap-2">
          {failed && (
            <button
              onClick={reloadProduct}
              className="h-btn cursor-pointer rounded-full bg-purple-600 px-6 text-xs font-bold text-white"
            >
              Повторить
            </button>
          )}
          <button
            onClick={() => setActiveTab('catalog')}
            className={`h-btn cursor-pointer rounded-full px-6 text-xs font-bold ${failed ? 'bg-slate-100 text-slate-700' : 'bg-purple-600 text-white'}`}
          >
            Вернуться в каталог
          </button>
        </div>
      </div>
    );
  }

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Строки «Характеристик»: только заполненные значения, без нулей и пустых строк (ТЗ 2.3).
  const dims = product.packageDimensions;
  const fmtNum = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  const specRows = (
    [
      ['Артикул', product.article],
      ['Размер картины', product.size && `${product.size} см`],
      ['Размер выкладки', product.canvasSize],
      ['Количество цветов', product.colorCount > 0 && `${product.colorCount}`],
      ['Подрамник', product.subframe],
      [
        'Габариты упаковки (Д × Ш × В)',
        dims.length > 0 && dims.width > 0 && dims.height > 0 && `${dims.length} × ${dims.width} × ${dims.height} см`,
      ],
      ['Вес с упаковкой', dims.weight > 0 && `${fmtNum(dims.weight)} кг`],
      ['Страна-производитель', product.country],
    ] as [string, string | false | undefined][]
  ).filter((r): r is [string, string] => !!r[1]);

  const favorite = isFavorite(product.id);
  const wishlisted = isWishlisted(product.id);
  const waitlisted = isWaitlisted(product.id);

  const bonusEarned = Math.round(product.price * 0.1);

  // Сколько штук уже в корзине: после добавления кнопка превращается в степпер, управляющий корзиной напрямую.
  const inCartQuantity = cart.find((i) => i.productId === product.id)?.quantity ?? 0;

  // «Купить сейчас»: кладём товар в корзину (если его там нет) и сразу ведём на оформление.
  // Оформляется вся корзина — отдельного заказа «в один клик» API не предусматривает.
  const handleBuyNow = () => {
    if (inCartQuantity === 0) addToCart(product);
    router.push(CHECKOUT_PATH);
  };

  const handleCopyArticle = () => {
    navigator.clipboard.writeText(product.article);
    showToast(`Артикул ${product.article} скопирован в буфер!`);
  };

  const handleShareProduct = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    showToast('Ссылка на товар скопирована!');
  };

  // Related products
  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        ((!!product.collection && p.collection === product.collection) ||
          (!!product.brand && p.brand === product.brand)),
    )
    .slice(0, 6);

  return (
    <div className="animate-in fade-in min-h-screen w-full bg-[#f8f9fc] pb-24 text-slate-900 duration-200">
      {/* Breadcrumb Navigation Bar */}
      <div className="border-b border-slate-200 bg-white/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs sm:px-6">
          <nav className="no-scrollbar flex items-center gap-2 overflow-x-auto text-slate-500">
            <button
              onClick={() => setActiveTab('catalog')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-purple-700"
            >
              Главная
            </button>
            <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
            <button
              onClick={() => setActiveTab('catalog')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-purple-700"
            >
              Каталог
            </button>
            <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
            {product.collection && (
              <>
                <span className="whitespace-nowrap text-slate-600">{product.collection}</span>
                <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
              </>
            )}
            <span className="max-w-[200px] truncate font-bold text-slate-900 sm:max-w-xs">{product.name}</span>
          </nav>

          <button
            onClick={() => setActiveTab('catalog')}
            className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Назад в каталог</span>
          </button>
        </div>
      </div>

      {/* Main Product Hero Grid */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-10">
          {/* ================= LEFT: GALLERY & IMAGES (440px) ================= */}
          <div className="space-y-4">
            {/* Main Showcase Image */}
            <div
              onTouchStart={(e) => {
                swipeStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
              }}
              onTouchEnd={(e) => {
                const start = swipeStart.current;
                swipeStart.current = null;
                const count = product.images.length;
                if (!start || count < 2) return;
                const dx = e.changedTouches[0].clientX - start.x;
                const dy = e.changedTouches[0].clientY - start.y;
                // Только горизонтальный жест: вертикальный оставляем прокрутке страницы.
                if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
                setActiveImageIndex((i) => (i + (dx < 0 ? 1 : -1) + count) % count);
              }}
              className="group relative mx-auto aspect-[3/4] w-[calc(70%-37.5px)] touch-pan-y overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100 shadow-sm lg:w-full"
            >
              <ProductImage
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105"
                onClick={() => setIsLightboxOpen(true)}
              />

              {/* Slider Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIndex((i) => (i - 1 + product.images.length) % product.images.length)}
                    className="absolute top-1/2 left-3 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 backdrop-blur-md transition-colors hover:bg-white"
                    aria-label="Предыдущее фото"
                    title="Предыдущее фото"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setActiveImageIndex((i) => (i + 1) % product.images.length)}
                    className="absolute top-1/2 right-3 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 backdrop-blur-md transition-colors hover:bg-white"
                    aria-label="Следующее фото"
                    title="Следующее фото"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {/* Badges Overlay */}
              <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                {product.badges?.map((badge, idx) => (
                  <span
                    key={idx}
                    className={`rounded-full px-3 py-1 text-[11px] font-black tracking-wider uppercase shadow-sm ${
                      badge.includes('-')
                        ? 'bg-rose-500 text-white'
                        : badge === 'Хит продаж'
                          ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                          : 'border border-slate-200 bg-white/95 text-slate-800 backdrop-blur-md'
                    }`}
                  >
                    {badge}
                  </span>
                ))}
              </div>

              {/* Favorite */}
              <button
                onClick={() => toggleFavorite(product.id)}
                className={`absolute top-4 right-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center transition-all active:scale-90 ${
                  favorite ? 'text-purple-600 hover:text-purple-700' : 'text-white hover:text-white/80'
                }`}
                title={favorite ? 'Удалить из избранного' : 'В избранное'}
                aria-label={favorite ? 'Удалить из избранного' : 'В избранное'}
                aria-pressed={favorite}
              >
                <Heart className={`h-7 w-7 ${favorite ? 'fill-current' : ''}`} />
              </button>

              {/* Action Overlays: Share & Zoom */}
              <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2">
                <button
                  onClick={handleShareProduct}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:bg-white"
                  title="Поделиться товаром"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsLightboxOpen(true)}
                  aria-label="Открыть фото на весь экран"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:bg-white"
                  title="Увеличить"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              {/* AR Live Module Badge if available */}
              {product.arVideoUrl && (
                <button
                  onClick={() => setActiveTab('ar_live')}
                  className="absolute bottom-4 left-4 flex h-btn cursor-pointer items-center gap-2 rounded-2xl border border-purple-200 bg-white/95 px-4 text-xs font-bold text-slate-900 shadow-lg backdrop-blur-md transition-all group-hover:border-purple-400 hover:bg-white"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-500 text-white shadow-xs">
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </div>
                  <div>
                    <span className="mr-1 font-black text-purple-600">AR Оживи!</span>
                    <span className="text-slate-600">Посмотреть 3D анимацию картины</span>
                  </div>
                </button>
              )}
            </div>

            {isLightboxOpen && (
              <ImageLightbox
                images={product.images}
                initialIndex={activeImageIndex}
                alt={product.name}
                onClose={closeLightbox}
                onIndexChange={setActiveImageIndex}
              />
            )}

            {/* Thumbnail Row */}
            {product.images.length > 1 && (
              <div className="no-scrollbar flex items-center gap-3 overflow-x-auto py-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`h-20 w-15 flex-shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 transition-all sm:h-24 sm:w-18 ${
                      activeImageIndex === idx
                        ? 'scale-102 border-purple-600 shadow-md shadow-purple-500/20'
                        : 'border-slate-200 opacity-80 hover:border-slate-300 hover:opacity-100'
                    }`}
                  >
                    <ProductImage src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Quick Guarantees Grid under gallery */}
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3 lg:grid-cols-1">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
                <Truck className="h-5 w-5 flex-shrink-0 text-purple-600" />
                <div className="text-[11px] leading-snug">
                  <span className="block font-bold text-slate-900">Бесплатная доставка</span>
                  <span className="text-slate-500">от 3 000 ₽ по РФ и РБ</span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
                <Sparkles className="h-5 w-5 flex-shrink-0 text-amber-500" />
                <div className="text-[11px] leading-snug">
                  <span className="block font-bold text-slate-900">Стразы с запасом +20%</span>
                  <span className="text-slate-500">Хватит с избытком</span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
                <ShieldCheck className="h-5 w-5 flex-shrink-0 text-emerald-600" />
                <div className="text-[11px] leading-snug">
                  <span className="block font-bold text-slate-900">Гарантия возврата</span>
                  <span className="text-slate-500">14 дней без вопросов</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT: PRODUCT DETAILS & BUY (5 cols) ================= */}
          <div className="space-y-6">
            {/* Top Brand & Title */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold tracking-widest text-purple-600 uppercase">
                  {[product.brand, product.collection].filter(Boolean).join(' • ')}
                </span>

                {product.article && (
                  <div
                    className="flex cursor-pointer items-center gap-1.5 font-mono hover:text-slate-900"
                    onClick={handleCopyArticle}
                  >
                    <span>Арт: {product.article}</span>
                    <Copy className="h-3 w-3 text-slate-400" />
                  </div>
                )}
              </div>

              <h1 className="font-display text-2xl leading-tight font-black tracking-tight text-slate-900 sm:text-3xl">
                {product.name}
              </h1>

              {/* Rating & Reviews Bar */}
              <div className="flex items-center gap-3 pt-1">
                {product.reviewsCount > 0 && (
                  <>
                    <div className="flex items-center text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="ml-1.5 text-sm font-bold text-slate-900">{product.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-xs text-slate-300">•</span>
                    <a href="#reviews" className="text-xs text-slate-600 underline hover:text-purple-600">
                      {product.reviewsCount} отзывов покупателей
                    </a>
                    <span className="text-xs text-slate-300">•</span>
                  </>
                )}
                <span className={`text-xs font-semibold ${product.inStock ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {product.inStock ? 'В наличии на складе' : 'Нет в наличии'}
                </span>
              </div>
            </div>

            {/* Price Block with Brand Purple accents */}
            <div className="space-y-3 rounded-3xl border border-purple-200/80 bg-purple-50/70 p-5 shadow-xs">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="price text-3xl tracking-tight sm:text-4xl">{formatPrice(product.price)}</span>
                  {product.oldPrice != null && (
                    <span className="font-mono text-base text-slate-400 line-through sm:text-lg">
                      {formatPrice(product.oldPrice)}
                    </span>
                  )}
                </div>

                {product.discountPercent != null && (
                  <span className="rounded-full bg-rose-500 px-2.5 py-1 text-xs font-black text-white shadow-xs">
                    −{product.discountPercent}%
                  </span>
                )}
              </div>

              {/* Начисление алмазиков за покупку */}
              <div className="flex items-center justify-between border-t border-purple-200/60 pt-2 text-xs">
                <span className="text-slate-600">Начислим за покупку:</span>
                <span className="flex items-center gap-1 font-mono font-bold text-purple-700">
                  <span>+{bonusEarned} алмазиков</span>
                </span>
              </div>
            </div>

            {/* Характеристики товара: размер и подрамник фиксированы для конкретного товара, не выбираются */}
            {(product.size || product.subframe) && (
              <div className="grid grid-cols-2 gap-3">
                {product.size && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] text-slate-500">Размер холста</div>
                    <div className="mt-1 text-xs font-bold text-slate-900">{product.size} см</div>
                  </div>
                )}
                {product.subframe && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] text-slate-500">Основа</div>
                    <div className="mt-1 text-xs font-bold text-slate-900">{product.subframe}</div>
                  </div>
                )}
              </div>
            )}

            {/* Purchase CTA Row */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                {/* Add to Cart Button */}
                {product.inStock && (
                  <button
                    onClick={handleBuyNow}
                    className="flex h-13 flex-1 cursor-pointer items-center justify-center rounded-full bg-accent px-4 text-sm font-extrabold tracking-wide text-white transition-colors hover:bg-accent/90"
                  >
                    Купить сейчас
                  </button>
                )}

                {product.inStock && inCartQuantity > 0 ? (
                  <div className="flex h-13 flex-1 items-center justify-between rounded-full bg-purple-600 px-2 text-white">
                    <button
                      onClick={() => updateCartQuantity(product.id, -1)}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15"
                      aria-label={inCartQuantity === 1 ? 'Удалить из корзины' : 'Уменьшить количество'}
                    >
                      <Minus className="h-5 w-5" strokeWidth={2.5} />
                    </button>
                    <div className="text-center leading-tight" aria-live="polite">
                      <div className="text-base font-extrabold">{inCartQuantity}</div>
                      <div className="text-xs font-medium">в корзине</div>
                    </div>
                    <button
                      onClick={() => updateCartQuantity(product.id, 1)}
                      disabled={inCartQuantity >= CART_MAX_QUANTITY}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Увеличить количество"
                    >
                      <Plus className="h-5 w-5" strokeWidth={2.5} />
                    </button>
                  </div>
                ) : product.inStock ? (
                  <button
                    onClick={() => addToCart(product)}
                    className="flex h-13 flex-1 cursor-pointer items-center justify-center rounded-full bg-purple-600 px-6 text-sm font-extrabold tracking-wide text-white transition-colors hover:bg-purple-700"
                  >
                    В корзину
                  </button>
                ) : (
                  <button
                    onClick={() => toggleWaitlist(product.id)}
                    className={`flex h-btn flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-6 text-sm font-bold transition-all ${
                      waitlisted
                        ? 'border-purple-200 bg-purple-50 text-purple-700'
                        : 'border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50'
                    }`}
                  >
                    <BellRing className="h-4 w-4" />
                    <span>{waitlisted ? 'Вы подписаны на поступление' : 'Сообщить о поступлении'}</span>
                  </button>
                )}

                {/* Wishlist button */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex h-13 w-13 flex-shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
                    wishlisted
                      ? 'bg-purple-600 text-white hover:bg-purple-700'
                      : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                  }`}
                  title={wishlisted ? 'Удалить из вишлиста' : 'В вишлист'}
                  aria-label={wishlisted ? 'Удалить из вишлиста' : 'В вишлист'}
                  aria-pressed={wishlisted}
                >
                  <WishlistGiftIcon className="h-6 w-6" />
                </button>
              </div>

              {/* Photo mosaic callout */}
              <div className="flex items-center justify-between rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 via-indigo-50/50 to-white p-3.5 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-purple-600" />
                  <span className="text-xs text-slate-800">
                    Хотите собрать <b>своё фото</b> в таком же стиле?
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('mosaic_studio')}
                  className="cursor-pointer rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-xs hover:bg-purple-700"
                >
                  Создать по фото
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ================= ACCORDIONS & DETAILED SPECS ================= */}
        <div className="mt-16 max-w-4xl space-y-4 border-t border-slate-200 pt-10">
          <h2 className="mb-6 font-display text-xl font-black text-slate-900 sm:text-2xl">
            Подробная информация о наборе
          </h2>

          {product.packageContents.length > 0 && (
            <Accordion
              icon={<Package className="h-5 w-5 text-purple-600" />}
              title="Комплектация"
              open={!!openSections.contents}
              onToggle={() => toggleSection('contents')}
            >
              <ul className="grid grid-cols-1 gap-2.5 text-xs text-slate-700 sm:grid-cols-2 sm:text-sm">
                {product.packageContents.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2">
                    <Check className="h-4 w-4 flex-shrink-0 text-purple-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Accordion>
          )}

          {specRows.length > 0 && (
            <Accordion
              icon={<Layers className="h-5 w-5 text-sky-600" />}
              title="Дополнительная информация"
              open={!!openSections.specs}
              onToggle={() => toggleSection('specs')}
            >
              <table className="w-full divide-y divide-slate-100 text-xs sm:text-sm">
                <tbody className="divide-y divide-slate-100">
                  {specRows.map(([label, value]) => (
                    <tr key={label}>
                      <td className="py-2.5 text-slate-500">{label}</td>
                      <td className="py-2.5 text-right font-bold text-slate-900">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Accordion>
          )}

          {product.brand && (
            <Accordion
              icon={<Sparkles className="h-5 w-5 text-purple-600" />}
              title="Бренд"
              open={!!openSections.brand}
              onToggle={() => toggleSection('brand')}
            >
              {/* Описания бренда в API пока нет — показываем то, что есть, без выдуманного текста. */}
              <p className="text-xs leading-relaxed font-bold text-slate-900 sm:text-sm">{product.brand}</p>
            </Accordion>
          )}

          {/* Accordion 4: Доставка и оплата */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <button
              onClick={() => toggleSection('delivery')}
              className="flex w-full cursor-pointer items-center justify-between p-5 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 sm:text-base"
            >
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 text-emerald-600" />
                <span>Доставка и оплата</span>
              </div>
              {openSections.delivery ? (
                <ChevronUp className="h-5 w-5 text-slate-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-400" />
              )}
            </button>

            {openSections.delivery && (
              <div className="space-y-2 border-t border-slate-100 p-5 pt-0 text-xs leading-relaxed text-slate-700 sm:text-sm">
                <p>
                  <b>Доставка:</b> Бесплатно при заказе от 3 000 ₽. Курьерская доставка до двери, более 5 000 пунктов
                  выдачи СДЭК и Boxberry по всей России и Беларуси. Срок доставки: 1–4 рабочих дня.
                </p>
                <p>
                  <b>Оплата:</b> Быстрая и безопасная оплата по QR-коду Системы быстрых платежей (СБП) без комиссии
                  любого банка, а также банковскими картами МИР, Visa, Mastercard.
                </p>
              </div>
            )}
          </div>
        </div>

        <ProductReviews product={product} />

        {/* ================= RELATED PRODUCTS CAROUSEL ================= */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-10">
            <CategoryProductSlider
              title="Вам также может понравиться"
              subtitle="Другие шедевры из коллекции Color Vision of Life"
              products={relatedProducts}
              onViewAll={() => setActiveTab('catalog')}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const Accordion: React.FC<{
  icon: React.ReactNode;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ icon, title, open, onToggle, children }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
    <button
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full cursor-pointer items-center justify-between p-5 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 sm:text-base"
    >
      <div className="flex items-center gap-3">
        {icon}
        <span>{title}</span>
      </div>
      {open ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
    </button>
    {open && <div className="border-t border-slate-100 p-5">{children}</div>}
  </div>
);
