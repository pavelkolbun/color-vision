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
  } = useApp();

  const product = selectedProductModal || products[0];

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

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Товар не выбран</h2>
        <button
          onClick={() => setActiveTab('catalog')}
          className="px-6 py-2.5 rounded-full bg-purple-600 text-white font-bold text-xs"
        >
          Вернуться в каталог
        </button>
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
    <div className="w-full min-h-screen bg-[#f8f9fc] text-slate-900 pb-24 animate-in fade-in duration-200">
      {/* Breadcrumb Navigation Bar */}
      <div className="border-b border-slate-200 bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav className="flex items-center gap-2 text-slate-500 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('catalog')}
              className="hover:text-purple-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Главная
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <button
              onClick={() => setActiveTab('catalog')}
              className="hover:text-purple-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Каталог
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="text-slate-600 whitespace-nowrap">{product.collection}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="text-slate-900 font-bold truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
          </nav>

          <button
            onClick={() => setActiveTab('catalog')}
            className="flex items-center gap-1.5 text-xs text-purple-600 hover:text-purple-700 hover:underline font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Назад в каталог</span>
          </button>
        </div>
      </div>

      {/* Main Product Hero Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* ================= LEFT: GALLERY & IMAGES (7 cols) ================= */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Showcase Image */}
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/90 shadow-sm group">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  isZoomed ? 'scale-125 cursor-zoom-out' : 'group-hover:scale-105 cursor-zoom-in'
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
              />

              {/* Badges Overlay */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10 pointer-events-none">
                {product.badges?.map((badge, idx) => (
                  <span
                    key={idx}
                    className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider shadow-sm ${
                      badge.includes('-')
                        ? 'bg-rose-500 text-white'
                        : badge === 'Хит продаж'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                        : 'bg-white/95 backdrop-blur-md text-slate-800 border border-slate-200'
                    }`}
                  >
                    {badge}
                  </span>
                ))}
              </div>

              {/* Action Overlays: Zoom & Share */}
              <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                <button
                  onClick={handleShareProduct}
                  className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer backdrop-blur-md shadow-sm"
                  title="Поделиться товаром"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsZoomed(!isZoomed)}
                  className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer backdrop-blur-md shadow-sm"
                  title="Увеличить"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* AR Live Module Badge if available */}
              {product.arVideoUrl && (
                <button
                  onClick={() => setActiveTab('ar_live')}
                  className="absolute bottom-4 left-4 px-4 py-2.5 rounded-2xl bg-white/95 hover:bg-white text-slate-900 text-xs font-bold backdrop-blur-md border border-purple-200 flex items-center gap-2 cursor-pointer shadow-lg transition-all group-hover:border-purple-400"
                >
                  <div className="w-6 h-6 rounded-lg bg-sky-500 text-white flex items-center justify-center shadow-xs">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <div>
                    <span className="text-purple-600 font-black mr-1">AR Оживи!</span>
                    <span className="text-slate-600">Посмотреть 3D анимацию картины</span>
                  </div>
                </button>
              )}
            </div>

            {/* Thumbnail Row */}
            {product.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer flex-shrink-0 ${
                      activeImageIndex === idx
                        ? 'border-purple-600 shadow-md shadow-purple-500/20 scale-102'
                        : 'border-slate-200 opacity-80 hover:opacity-100 hover:border-slate-300'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Quick Guarantees Grid under gallery */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3">
                <Truck className="w-5 h-5 text-purple-600 flex-shrink-0" />
                <div className="text-[11px] leading-snug">
                  <span className="font-bold text-slate-900 block">Бесплатная доставка</span>
                  <span className="text-slate-500">от 3 000 ₽ по РФ и РБ</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div className="text-[11px] leading-snug">
                  <span className="font-bold text-slate-900 block">Стразы с запасом +20%</span>
                  <span className="text-slate-500">Хватит с избытком</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <div className="text-[11px] leading-snug">
                  <span className="font-bold text-slate-900 block">Гарантия возврата</span>
                  <span className="text-slate-500">14 дней без вопросов</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT: PRODUCT DETAILS & BUY (5 cols) ================= */}
          <div className="lg:col-span-5 space-y-6">
            {/* Top Brand & Title */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="uppercase font-bold tracking-widest text-purple-600">
                  {product.brand} • {product.collection}
                </span>

                <div className="flex items-center gap-1.5 font-mono cursor-pointer hover:text-slate-900" onClick={handleCopyArticle}>
                  <span>Арт: {product.article}</span>
                  <Copy className="w-3 h-3 text-slate-400" />
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900 tracking-tight leading-tight">
                {product.name}
              </h1>

              {/* Rating & Reviews Bar */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="ml-1.5 font-bold text-slate-900 text-sm">{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-xs text-slate-300">•</span>
                <a href="#reviews" className="text-xs text-slate-600 hover:text-purple-600 underline">
                  {product.reviewsCount} отзывов покупателей
                </a>
                <span className="text-xs text-slate-300">•</span>
                <span className={`text-xs font-semibold ${product.inStock ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {product.inStock ? 'В наличии на складе' : 'Нет в наличии'}
                </span>
              </div>
            </div>

            {/* Price Block with Brand Purple accents */}
            <div className="p-5 rounded-3xl bg-purple-50/70 border border-purple-200/80 space-y-3 shadow-xs">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-black font-mono text-purple-700 tracking-tight">
                    {calculatedPrice.toLocaleString()} ₽
                  </span>
                  {product.oldPrice && (
                    <span className="text-base sm:text-lg text-slate-400 line-through font-mono">
                      {(product.oldPrice + (selectedSize === '40×50' ? 700 : 0)).toLocaleString()} ₽
                    </span>
                  )}
                </div>

                {product.oldPrice && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-500 text-white font-black text-xs shadow-xs">
                    -20%
                  </span>
                )}
              </div>

              {/* CVL Club bonus points notification */}
              <div className="pt-2 border-t border-purple-200/60 flex items-center justify-between text-xs">
                <span className="text-slate-600">Начислим за покупку:</span>
                <span className="font-mono font-bold text-purple-700 flex items-center gap-1">
                  <span>+{bonusEarned} баллов</span>
                  <span className="text-[10px] text-slate-500">(в CVL Club)</span>
                </span>
              </div>
            </div>

            {/* Selector 1: Size Choice */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-900 uppercase tracking-wider">Выберите размер холста</span>
                <span className="text-slate-500">
                  {selectedSize === '30×40' ? '24-36 оттенков' : 'Премиум 48 оттенков'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSize('30×40')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedSize === '30×40'
                      ? 'bg-purple-50 border-purple-600 shadow-xs ring-1 ring-purple-600/30'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                    <span>30 × 40 см</span>
                    {selectedSize === '30×40' && <Check className="w-3.5 h-3.5 text-purple-600" />}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Компактный формат</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSize('40×50')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedSize === '40×50'
                      ? 'bg-purple-50 border-purple-600 shadow-xs ring-1 ring-purple-600/30'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                    <span>40 × 50 см</span>
                    {selectedSize === '40×50' && <Check className="w-3.5 h-3.5 text-purple-600" />}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Максимальная детализация (+700 ₽)</div>
                </button>
              </div>
            </div>

            {/* Selector 2: Subframe Choice */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-900 uppercase tracking-wider">Исполнение подрамника</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSubframe('На подрамнике')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedSubframe === 'На подрамнике'
                      ? 'bg-purple-50 border-purple-600 shadow-xs ring-1 ring-purple-600/30'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                    <span>На подрамнике</span>
                    {selectedSubframe === 'На подрамнике' && <Check className="w-3.5 h-3.5 text-purple-600" />}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Галерейная натяжка (на стену)</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSubframe('Без подрамника')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedSubframe === 'Без подрамника'
                      ? 'bg-purple-50 border-purple-600 shadow-xs ring-1 ring-purple-600/30'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                    <span>Без подрамника</span>
                    {selectedSubframe === 'Без подрамника' && <Check className="w-3.5 h-3.5 text-purple-600" />}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Холст в тубусе (-300 ₽)</div>
                </button>
              </div>
            </div>

            {/* Purchase CTA Row */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="flex items-center bg-white border border-slate-200 rounded-2xl p-1 shadow-xs">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer font-bold"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-sm font-mono text-slate-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer font-bold"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Button */}
                {product.inStock ? (
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 py-4 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm tracking-wide shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Добавить в корзину • {(calculatedPrice * quantity).toLocaleString()} ₽</span>
                  </button>
                ) : (
                  <button
                    onClick={() => toggleWaitlist(product.id)}
                    className={`flex-1 py-4 px-6 rounded-2xl font-bold text-sm transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                      waitlisted
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-xs'
                    }`}
                  >
                    <BellRing className="w-4 h-4" />
                    <span>{waitlisted ? 'Вы подписаны на поступление' : 'Сообщить о поступлении'}</span>
                  </button>
                )}

                {/* Favorite & Wishlist buttons */}
                <button
                  onClick={() => toggleFavorite(product.id)}
                  className={`w-13 h-13 rounded-2xl border flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
                    favorite
                      ? 'bg-rose-500 text-white border-rose-500 shadow-md'
                      : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 shadow-xs'
                  }`}
                  title="В избранное"
                >
                  <Heart className={`w-5 h-5 ${favorite ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`w-13 h-13 rounded-2xl border flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
                    wishlisted
                      ? 'bg-purple-600 text-white border-purple-600 shadow-md'
                      : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 shadow-xs'
                  }`}
                  title="В вишлист"
                >
                  <Bookmark className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Photo mosaic callout */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50/50 to-white border border-purple-200 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span className="text-xs text-slate-800">
                    Хотите собрать <b>своё фото</b> в таком же стиле?
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('mosaic_studio')}
                  className="px-3 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 cursor-pointer whitespace-nowrap shadow-xs"
                >
                  Создать по фото
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ================= ACCORDIONS & DETAILED SPECS ================= */}
        <div className="mt-16 pt-10 border-t border-slate-200 max-w-4xl space-y-4">
          <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900 mb-6">
            Подробная информация о наборе
          </h2>

          {/* Accordion 1: Комплектация набора */}
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
            <button
              onClick={() => toggleSection('contents')}
              className="w-full p-5 text-left font-bold text-sm sm:text-base text-slate-900 flex items-center justify-between cursor-pointer hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-purple-600" />
                <span>Комплектация набора (Всё включено)</span>
              </div>
              {openSections.contents ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>

            {openSections.contents && (
              <div className="p-5 pt-0 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-slate-700">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.packageContents.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50">
                      <Check className="w-4 h-4 text-purple-600 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                  <li className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50">
                    <Check className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span>Удобный рифленый лоток с носиком для кристаллов</span>
                  </li>
                  <li className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50">
                    <Check className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span>Пинцет из нержавеющей стали для точной выкладки</span>
                  </li>
                  <li className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50">
                    <Check className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span>Подарочная фирменная коробка Color Vision of Life</span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Accordion 2: Характеристики и габариты */}
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
            <button
              onClick={() => toggleSection('specs')}
              className="w-full p-5 text-left font-bold text-sm sm:text-base text-slate-900 flex items-center justify-between cursor-pointer hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <Layers className="w-5 h-5 text-sky-600" />
                <span>Характеристики и габариты</span>
              </div>
              {openSections.specs ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>

            {openSections.specs && (
              <div className="p-5 pt-0 border-t border-slate-100 text-xs sm:text-sm">
                <table className="w-full divide-y divide-slate-100">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 text-slate-500">Размер картины</td>
                      <td className="py-2.5 font-bold text-slate-900 text-right font-mono">{selectedSize} см</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Тип выкладки</td>
                      <td className="py-2.5 font-bold text-slate-900 text-right">Полная (100% заполнение холста)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Форма кристаллов</td>
                      <td className="py-2.5 font-bold text-slate-900 text-right">5D алмазная огранка (светоотражающие грани)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Количество оттенков</td>
                      <td className="py-2.5 font-bold text-purple-700 text-right font-mono">{product.colorCount} цветов</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Основа</td>
                      <td className="py-2.5 font-bold text-slate-900 text-right">{selectedSubframe}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Габариты упаковки</td>
                      <td className="py-2.5 font-bold text-slate-900 text-right font-mono">
                        {product.packageDimensions.length} × {product.packageDimensions.width} × {product.packageDimensions.height} см
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Вес с упаковкой</td>
                      <td className="py-2.5 font-bold text-slate-900 text-right font-mono">{product.packageDimensions.weight} кг</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 text-slate-500">Страна бренда и производства</td>
                      <td className="py-2.5 font-bold text-slate-900 text-right">{product.country}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Accordion 3: О бренде Color Vision of Life */}
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
            <button
              onClick={() => toggleSection('brand')}
              className="w-full p-5 text-left font-bold text-sm sm:text-base text-slate-900 flex items-center justify-between cursor-pointer hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <span>О бренде Color Vision of Life</span>
              </div>
              {openSections.brand ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>

            {openSections.brand && (
              <div className="p-5 pt-0 border-t border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2">
                <p>
                  <b>Color Vision of Life</b> — премиальный бренд алмазной мозаики и медитативного творчества. Мы создаем наборы, в которых каждая деталь доведена до совершенства: от плотного художественного холста и сверхстойкого немецкого клея до кристаллов с безупречной лазерной огранкой.
                </p>
                <p>
                  Каждая картина оживает благодаря глубокой цветопередаче и технологии дополненной реальности (AR), позволяющей увидеть движение сюжета прямо через экран смартфона.
                </p>
              </div>
            )}
          </div>

          {/* Accordion 4: Доставка и оплата */}
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
            <button
              onClick={() => toggleSection('delivery')}
              className="w-full p-5 text-left font-bold text-sm sm:text-base text-slate-900 flex items-center justify-between cursor-pointer hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-emerald-600" />
                <span>Доставка и оплата</span>
              </div>
              {openSections.delivery ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>

            {openSections.delivery && (
              <div className="p-5 pt-0 border-t border-slate-100 text-xs sm:text-sm text-slate-700 space-y-2 leading-relaxed">
                <p>
                  <b>Доставка:</b> Бесплатно при заказе от 3 000 ₽. Курьерская доставка до двери, более 5 000 пунктов выдачи СДЭК и Boxberry по всей России и Беларуси. Срок доставки: 1–4 рабочих дня.
                </p>
                <p>
                  <b>Оплата:</b> Быстрая и безопасная оплата по QR-коду Системы быстрых платежей (СБП) без комиссии любого банка, а также банковскими картами МИР, Visa, Mastercard.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ================= REVIEWS SECTION ================= */}
        <div id="reviews" className="mt-16 pt-10 border-t border-slate-200 max-w-4xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900">
                Отзывы покупателей ({productReviews.length})
              </h2>
              <p className="text-xs text-slate-500">Только реальные впечатления тех, кто собрал эту картину</p>
            </div>

            <button
              onClick={() => setIsReviewModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
            >
              <MessageSquarePlus className="w-4 h-4 text-purple-600" />
              <span>Оставить свой отзыв</span>
            </button>
          </div>

          {/* Rating Summary Card */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-center gap-8">
            <div className="text-center sm:text-left space-y-1">
              <div className="text-4xl sm:text-5xl font-black font-mono text-purple-700">
                {product.rating.toFixed(1)}
              </div>
              <div className="flex items-center justify-center sm:justify-start text-amber-400">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <div className="text-xs text-slate-500">{product.reviewsCount} оценок</div>
            </div>

            <div className="flex-1 w-full space-y-1.5">
              {[
                { stars: 5, pct: '92%' },
                { stars: 4, pct: '8%' },
                { stars: 3, pct: '0%' },
                { stars: 2, pct: '0%' },
                { stars: 1, pct: '0%' },
              ].map((row) => (
                <div key={row.stars} className="flex items-center gap-2 text-xs">
                  <span className="w-4 font-bold text-slate-500">{row.stars}★</span>
                  <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-purple-600 h-full rounded-full" style={{ width: row.pct }} />
                  </div>
                  <span className="w-8 text-right font-mono text-slate-500">{row.pct}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            {productReviews.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500 shadow-xs">
                Пока никто не оставил отзыв. Будьте первыми!
              </div>
            ) : (
              productReviews.map((rev) => (
                <div key={rev.id} className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        {rev.authorName.charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{rev.authorName}</div>
                        <div className="text-[10px] text-slate-400">{rev.date}</div>
                      </div>
                    </div>

                    <div className="flex items-center text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed pt-1">{rev.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ================= RELATED PRODUCTS CAROUSEL ================= */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-10 border-t border-slate-200">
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
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Оставить отзыв о картине</h3>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Ваша оценка</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= newRating ? 'text-amber-500 fill-current' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Ваше имя</label>
                <input
                  type="text"
                  required
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  placeholder="Екатерина"
                  className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Текст отзыва</label>
                <textarea
                  required
                  rows={4}
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Поделитесь впечатлениями о качестве кристаллов, клеевого слоя и результате сборки..."
                  className="w-full p-3 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-purple-600 text-white font-extrabold text-xs shadow-md shadow-purple-500/25 hover:bg-purple-700 transition-all cursor-pointer"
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
