'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MosaicSize, SubframeOption } from '../types';
import {
  ArrowLeft,
  Star,
  Heart,
  Bookmark,
  ShoppingBag,
  BellRing,
  Check,
  ChevronDown,
  ChevronUp,
  Package,
  ShieldCheck,
  Truck,
  Sparkles,
  MessageSquarePlus,
  Play,
  Share2,
  Copy,
  Layers,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import { CategoryProductSlider } from './CategoryProductSlider';

export const ProductPage: React.FC = () => {
  const {
    selectedProductModal,
    setActiveTab,
    addToCart,
    setIsCartOpen,
    toggleFavorite,
    isFavorite,
    toggleWishlist,
    isWishlisted,
    toggleWaitlist,
    isWaitlisted,
    reviews,
    submitReview,
    products,
    showToast,
    productStatus,
    reloadProduct,
  } = useApp();

  const product = selectedProductModal;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<MosaicSize>(product?.size || '30×40');
  const [selectedSubframe, setSelectedSubframe] = useState<SubframeOption>(product?.subframe || 'На подрамнике');
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);

  // Accordions open/close state
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({
    contents: true,
    specs: true,
    brand: false,
    delivery: false,
  });

  // Review submission modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newReviewText, setNewReviewText] = useState('');

  // Scroll to top on product change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product) {
      setSelectedSize(product.size);
      setSelectedSubframe(product.subframe);
      setActiveImageIndex(0);
      setQuantity(1);
    }
  }, [product?.id]);

  // Превью из списка показываем сразу; заглушки — только если товара ещё (или вообще) нет.
  if (!product && productStatus === 'loading') {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2" aria-busy="true">
        <div className="aspect-square animate-pulse rounded-3xl bg-slate-200/70" />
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

  const productReviews = reviews.filter((r) => r.productId === product.id && r.status === 'одобрен');
  const favorite = isFavorite(product.id);
  const wishlisted = isWishlisted(product.id);
  const waitlisted = isWaitlisted(product.id);

  // Price adjustment based on size and subframe
  let calculatedPrice = product.price;
  if (selectedSize === '40×50' && product.size === '30×40') calculatedPrice += 700;
  if (selectedSubframe === 'Без подрамника' && product.subframe === 'На подрамнике') calculatedPrice -= 300;
  calculatedPrice = Math.max(990, calculatedPrice);

  const bonusEarned = Math.round(calculatedPrice * 0.1);

  const handleAddToCart = () => {
    addToCart(product, selectedSubframe, selectedSize, quantity);
    setIsCartOpen(true);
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

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;
    submitReview(product.id, newRating, newAuthorName || 'Покупатель', newReviewText);
    setIsReviewModalOpen(false);
    setNewReviewText('');
    setNewAuthorName('');
    showToast('Отзыв отправлен на модерацию. Спасибо!');
  };

  // Related products
  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.collection === product.collection || p.brand === product.brand))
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
            <span className="whitespace-nowrap text-slate-600">{product.collection}</span>
            <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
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
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* ================= LEFT: GALLERY & IMAGES (7 cols) ================= */}
          <div className="space-y-4 lg:col-span-7">
            {/* Main Showcase Image */}
            <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100 shadow-sm">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className={`h-full w-full object-cover transition-transform duration-500 ${
                  isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in group-hover:scale-105'
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
              />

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

              {/* Action Overlays: Zoom & Share */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                <button
                  onClick={handleShareProduct}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:bg-white"
                  title="Поделиться товаром"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsZoomed(!isZoomed)}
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

            {/* Thumbnail Row */}
            {product.images.length > 1 && (
              <div className="no-scrollbar flex items-center gap-3 overflow-x-auto py-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`h-20 w-20 flex-shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 transition-all sm:h-24 sm:w-24 ${
                      activeImageIndex === idx
                        ? 'scale-102 border-purple-600 shadow-md shadow-purple-500/20'
                        : 'border-slate-200 opacity-80 hover:border-slate-300 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Quick Guarantees Grid under gallery */}
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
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
          <div className="space-y-6 lg:col-span-5">
            {/* Top Brand & Title */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold tracking-widest text-purple-600 uppercase">
                  {product.brand} • {product.collection}
                </span>

                <div
                  className="flex cursor-pointer items-center gap-1.5 font-mono hover:text-slate-900"
                  onClick={handleCopyArticle}
                >
                  <span>Арт: {product.article}</span>
                  <Copy className="h-3 w-3 text-slate-400" />
                </div>
              </div>

              <h1 className="font-display text-2xl leading-tight font-black tracking-tight text-slate-900 sm:text-3xl">
                {product.name}
              </h1>

              {/* Rating & Reviews Bar */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center text-amber-500">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="ml-1.5 text-sm font-bold text-slate-900">{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-xs text-slate-300">•</span>
                <a href="#reviews" className="text-xs text-slate-600 underline hover:text-purple-600">
                  {product.reviewsCount} отзывов покупателей
                </a>
                <span className="text-xs text-slate-300">•</span>
                <span className={`text-xs font-semibold ${product.inStock ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {product.inStock ? 'В наличии на складе' : 'Нет в наличии'}
                </span>
              </div>
            </div>

            {/* Price Block with Brand Purple accents */}
            <div className="space-y-3 rounded-3xl border border-purple-200/80 bg-purple-50/70 p-5 shadow-xs">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-3xl font-black tracking-tight text-purple-700 sm:text-4xl">
                    {calculatedPrice.toLocaleString()} ₽
                  </span>
                  {product.oldPrice && (
                    <span className="font-mono text-base text-slate-400 line-through sm:text-lg">
                      {(product.oldPrice + (selectedSize === '40×50' ? 700 : 0)).toLocaleString()} ₽
                    </span>
                  )}
                </div>

                {product.oldPrice && (
                  <span className="rounded-full bg-rose-500 px-2.5 py-1 text-xs font-black text-white shadow-xs">
                    -20%
                  </span>
                )}
              </div>

              {/* CVL Club bonus points notification */}
              <div className="flex items-center justify-between border-t border-purple-200/60 pt-2 text-xs">
                <span className="text-slate-600">Начислим за покупку:</span>
                <span className="flex items-center gap-1 font-mono font-bold text-purple-700">
                  <span>+{bonusEarned} баллов</span>
                  <span className="text-[10px] text-slate-500">(в CVL Club)</span>
                </span>
              </div>
            </div>

            {/* Selector 1: Size Choice */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold tracking-wider text-slate-900 uppercase">Выберите размер холста</span>
                <span className="text-slate-500">
                  {selectedSize === '30×40' ? '24-36 оттенков' : 'Премиум 48 оттенков'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSize('30×40')}
                  className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                    selectedSize === '30×40'
                      ? 'border-purple-600 bg-purple-50 shadow-xs ring-1 ring-purple-600/30'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>30 × 40 см</span>
                    {selectedSize === '30×40' && <Check className="h-3.5 w-3.5 text-purple-600" />}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Компактный формат</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSize('40×50')}
                  className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                    selectedSize === '40×50'
                      ? 'border-purple-600 bg-purple-50 shadow-xs ring-1 ring-purple-600/30'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>40 × 50 см</span>
                    {selectedSize === '40×50' && <Check className="h-3.5 w-3.5 text-purple-600" />}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Максимальная детализация (+700 ₽)</div>
                </button>
              </div>
            </div>

            {/* Selector 2: Subframe Choice */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold tracking-wider text-slate-900 uppercase">Исполнение подрамника</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSubframe('На подрамнике')}
                  className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                    selectedSubframe === 'На подрамнике'
                      ? 'border-purple-600 bg-purple-50 shadow-xs ring-1 ring-purple-600/30'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>На подрамнике</span>
                    {selectedSubframe === 'На подрамнике' && <Check className="h-3.5 w-3.5 text-purple-600" />}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Галерейная натяжка (на стену)</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSubframe('Без подрамника')}
                  className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                    selectedSubframe === 'Без подрамника'
                      ? 'border-purple-600 bg-purple-50 shadow-xs ring-1 ring-purple-600/30'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>Без подрамника</span>
                    {selectedSubframe === 'Без подрамника' && <Check className="h-3.5 w-3.5 text-purple-600" />}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Холст в тубусе (-300 ₽)</div>
                </button>
              </div>
            </div>

            {/* Purchase CTA Row */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="flex items-center rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl font-bold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-bold text-slate-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl font-bold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Button */}
                {product.inStock ? (
                  <button
                    onClick={handleAddToCart}
                    className="flex h-btn flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 active:scale-95"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Добавить в корзину • {(calculatedPrice * quantity).toLocaleString()} ₽</span>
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

                {/* Favorite & Wishlist buttons */}
                <button
                  onClick={() => toggleFavorite(product.id)}
                  className={`flex h-13 w-13 flex-shrink-0 cursor-pointer items-center justify-center rounded-2xl border transition-all ${
                    favorite
                      ? 'border-rose-500 bg-rose-500 text-white shadow-md'
                      : 'border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50'
                  }`}
                  title="В избранное"
                >
                  <Heart className={`h-5 w-5 ${favorite ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex h-13 w-13 flex-shrink-0 cursor-pointer items-center justify-center rounded-2xl border transition-all ${
                    wishlisted
                      ? 'border-purple-600 bg-purple-600 text-white shadow-md'
                      : 'border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50'
                  }`}
                  title="В вишлист"
                >
                  <Bookmark className={`h-5 w-5 ${wishlisted ? 'fill-current' : ''}`} />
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

          {/* Accordion 1: Комплектация набора */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <button
              onClick={() => toggleSection('contents')}
              className="flex w-full cursor-pointer items-center justify-between p-5 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 sm:text-base"
            >
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-purple-600" />
                <span>Комплектация набора (Всё включено)</span>
              </div>
              {openSections.contents ? (
                <ChevronUp className="h-5 w-5 text-slate-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-400" />
              )}
            </button>

            {openSections.contents && (
              <div className="space-y-2 border-t border-slate-100 p-5 pt-0 text-xs text-slate-700 sm:text-sm">
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {product.packageContents.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2">
                      <Check className="h-4 w-4 flex-shrink-0 text-purple-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                  <li className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2">
                    <Check className="h-4 w-4 flex-shrink-0 text-purple-600" />
                    <span>Удобный рифленый лоток с носиком для кристаллов</span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2">
                    <Check className="h-4 w-4 flex-shrink-0 text-purple-600" />
                    <span>Пинцет из нержавеющей стали для точной выкладки</span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2">
                    <Check className="h-4 w-4 flex-shrink-0 text-purple-600" />
                    <span>Подарочная фирменная коробка Color Vision of Life</span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Accordion 2: Характеристики и габариты */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <button
              onClick={() => toggleSection('specs')}
              className="flex w-full cursor-pointer items-center justify-between p-5 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 sm:text-base"
            >
              <div className="flex items-center gap-3">
                <Layers className="h-5 w-5 text-sky-600" />
                <span>Характеристики и габариты</span>
              </div>
              {openSections.specs ? (
                <ChevronUp className="h-5 w-5 text-slate-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-400" />
              )}
            </button>

            {openSections.specs && (
              <div className="border-t border-slate-100 p-5 pt-0 text-xs sm:text-sm">
                <table className="w-full divide-y divide-slate-100">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 text-slate-500">Размер картины</td>
                      <td className="py-2.5 text-right font-mono font-bold text-slate-900">{selectedSize} см</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Тип выкладки</td>
                      <td className="py-2.5 text-right font-bold text-slate-900">Полная (100% заполнение холста)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Форма кристаллов</td>
                      <td className="py-2.5 text-right font-bold text-slate-900">
                        5D алмазная огранка (светоотражающие грани)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Количество оттенков</td>
                      <td className="py-2.5 text-right font-mono font-bold text-purple-700">
                        {product.colorCount} цветов
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Основа</td>
                      <td className="py-2.5 text-right font-bold text-slate-900">{selectedSubframe}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Габариты упаковки</td>
                      <td className="py-2.5 text-right font-mono font-bold text-slate-900">
                        {product.packageDimensions.length} × {product.packageDimensions.width} ×{' '}
                        {product.packageDimensions.height} см
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Вес с упаковкой</td>
                      <td className="py-2.5 text-right font-mono font-bold text-slate-900">
                        {product.packageDimensions.weight} кг
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Страна бренда и производства</td>
                      <td className="py-2.5 text-right font-bold text-slate-900">{product.country}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Accordion 3: О бренде Color Vision of Life */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <button
              onClick={() => toggleSection('brand')}
              className="flex w-full cursor-pointer items-center justify-between p-5 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 sm:text-base"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-purple-600" />
                <span>О бренде Color Vision of Life</span>
              </div>
              {openSections.brand ? (
                <ChevronUp className="h-5 w-5 text-slate-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-400" />
              )}
            </button>

            {openSections.brand && (
              <div className="space-y-2 border-t border-slate-100 p-5 pt-0 text-xs leading-relaxed text-slate-700 sm:text-sm">
                <p>
                  <b>Color Vision of Life</b> — премиальный бренд алмазной мозаики и медитативного творчества. Мы
                  создаем наборы, в которых каждая деталь доведена до совершенства: от плотного художественного холста и
                  сверхстойкого немецкого клея до кристаллов с безупречной лазерной огранкой.
                </p>
                <p>
                  Каждая картина оживает благодаря глубокой цветопередаче и технологии дополненной реальности (AR),
                  позволяющей увидеть движение сюжета прямо через экран смартфона.
                </p>
              </div>
            )}
          </div>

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

        {/* ================= REVIEWS SECTION ================= */}
        <div id="reviews" className="mt-16 max-w-4xl space-y-6 border-t border-slate-200 pt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-black text-slate-900 sm:text-2xl">
                Отзывы покупателей ({productReviews.length})
              </h2>
              <p className="text-xs text-slate-500">Только реальные впечатления тех, кто собрал эту картину</p>
            </div>

            <button
              onClick={() => setIsReviewModalOpen(true)}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-5 text-xs font-bold text-purple-700 shadow-xs transition-colors hover:bg-purple-100"
            >
              <MessageSquarePlus className="h-4 w-4 text-purple-600" />
              <span>Оставить свой отзыв</span>
            </button>
          </div>

          {/* Rating Summary Card */}
          <div className="flex flex-col items-center gap-8 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:flex-row">
            <div className="space-y-1 text-center sm:text-left">
              <div className="font-mono text-4xl font-black text-purple-700 sm:text-5xl">
                {product.rating.toFixed(1)}
              </div>
              <div className="flex items-center justify-center text-amber-400 sm:justify-start">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <div className="text-xs text-slate-500">{product.reviewsCount} оценок</div>
            </div>

            <div className="w-full flex-1 space-y-1.5">
              {[
                { stars: 5, pct: '92%' },
                { stars: 4, pct: '8%' },
                { stars: 3, pct: '0%' },
                { stars: 2, pct: '0%' },
                { stars: 1, pct: '0%' },
              ].map((row) => (
                <div key={row.stars} className="flex items-center gap-2 text-xs">
                  <span className="w-4 font-bold text-slate-500">{row.stars}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-purple-600" style={{ width: row.pct }} />
                  </div>
                  <span className="w-8 text-right font-mono text-slate-500">{row.pct}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            {productReviews.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 shadow-xs">
                Пока никто не оставил отзыв. Будьте первыми!
              </div>
            ) : (
              productReviews.map((rev) => (
                <div key={rev.id} className="space-y-2 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-xs font-bold text-white shadow-xs">
                        {rev.authorName.charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{rev.authorName}</div>
                        <div className="text-[10px] text-slate-400">{rev.date}</div>
                      </div>
                    </div>

                    <div className="flex items-center text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <p className="pt-1 text-xs leading-relaxed text-slate-700">{rev.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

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

      {/* Review Submission Modal Dialog */}
      {isReviewModalOpen && (
        <div className="animate-in fade-in fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-150">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-slate-900">Оставить отзыв о картине</h3>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ваша оценка</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="cursor-pointer p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${star <= newRating ? 'fill-current text-amber-500' : 'text-slate-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ваше имя</label>
                <input
                  type="text"
                  required
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  placeholder="Екатерина"
                  className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Текст отзыва</label>
                <textarea
                  required
                  rows={4}
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Поделитесь впечатлениями о качестве кристаллов, клеевого слоя и результате сборки..."
                  className="w-full resize-none rounded-xl border border-input-border bg-white p-3 input-text text-slate-900 outline-none focus:border-purple-600"
                />
              </div>

              <button
                type="submit"
                className="h-btn w-full cursor-pointer rounded-xl bg-purple-600 text-xs font-extrabold text-white shadow-md shadow-purple-500/25 transition-all hover:bg-purple-700"
              >
                Отправить отзыв
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
