'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Product,
  Review,
  NewsItem,
  GenerationCode,
  User,
  ItemStatus,
  MosaicSize,
  SubframeOption,
  OrderStatus,
} from '../types';
import {
  X,
  Layers,
  MessageSquare,
  Newspaper,
  Bell,
  Users,
  KeyRound,
  HelpCircle,
  ShoppingBag,
  Plus,
  Check,
  Ban,
  Trash2,
  Edit3,
  Eye,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Send,
} from 'lucide-react';

export const AdminPanelModal: React.FC = () => {
  const {
    isAdminOpen,
    setIsAdminOpen,
    products,
    setProducts,
    reviews,
    approveReview,
    rejectReview,
    deleteReview,
    news,
    setNews,
    codes,
    createCode,
    campaigns,
    sendBroadcastCampaign,
    orders,
    currentUser,
    updateUserProfile,
    showToast,
  } = useApp();

  const [adminTab, setAdminTab] = useState<'catalog' | 'reviews' | 'news' | 'campaigns' | 'users' | 'codes' | 'orders'>(
    'catalog',
  );

  // Filter for reviews
  const [reviewFilter, setReviewFilter] = useState<'all' | 'на модерации' | 'одобрен' | 'отклонен'>('all');

  // New product form modal
  const [isNewProductOpen, setIsNewProductOpen] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdArticle, setNewProdArticle] = useState('');
  const [newProdPrice, setNewProdPrice] = useState(2490);
  const [newProdSize, setNewProdSize] = useState<MosaicSize>('30×40');
  const [newProdSubframe, setNewProdSubframe] = useState<SubframeOption>('На подрамнике');
  const [newProdCollection, setNewProdCollection] = useState('DIY Портреты');
  const [newProdColors, setNewProdColors] = useState(36);
  const [newProdStatus, setNewProdStatus] = useState<ItemStatus>('Опубликован');

  // New Code modal
  const [codeSize, setCodeSize] = useState<MosaicSize>('30×40');
  const [codeLimit, setCodeLimit] = useState(3);

  // New broadcast campaign form
  const [campName, setCampName] = useState('');
  const [campChannel, setCampChannel] = useState<'push' | 'in-app' | 'SMS'>('push');
  const [campType, setCampType] = useState<'реклама' | 'сервисное'>('реклама');
  const [campTitle, setCampTitle] = useState('');
  const [campMessage, setCampMessage] = useState('');
  const [campAudience, setCampAudience] = useState('Только с согласием на маркетинг');

  // Reject review modal
  const [rejectModalRevId, setRejectModalRevId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Нарушение правил оформления отзыва');

  if (!isAdminOpen) return null;

  // Filtered reviews
  const filteredReviews = reviews.filter((r) => (reviewFilter === 'all' ? true : r.status === reviewFilter));

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const newP: Product = {
      id: `prod-${Date.now()}`,
      name: newProdName || 'Новая алмазная мозаика',
      article: newProdArticle || `CVL-${Math.floor(1000 + Math.random() * 9000)}`,
      size: newProdSize,
      canvasSize: `${newProdSize} см`,
      brand: 'Color Vision of Life',
      subframe: newProdSubframe,
      collection: newProdCollection,
      colorCount: Number(newProdColors),
      description: 'Новый набор алмазной мозаики ручной работы высочайшего качества.',
      images: [
        'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80',
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80',
      ],
      status: newProdStatus,
      inStock: true,
      price: Number(newProdPrice),
      packageContents: ['Холст на подрамнике', 'Набор страз 5D', 'Стилус и лоток', 'Код генератора'],
      packageDimensions: { length: 42, width: 32, height: 4, weight: 0.9 },
      country: 'Россия',
      rating: 5.0,
      reviewsCount: 0,
    };

    setProducts((prev) => [newP, ...prev]);
    setIsNewProductOpen(false);
    showToast(`Товар «${newP.name}» создан со статусом «${newProdStatus}»`);
  };

  const handleProductStatusChange = (prodId: string, newStatus: ItemStatus) => {
    setProducts((prev) => prev.map((p) => (p.id === prodId ? { ...p, status: newStatus } : p)));
    showToast(`Статус товара обновлен: ${newStatus}`);
  };

  const handleCreateCode = () => {
    createCode(codeSize, codeLimit);
  };

  const handleSendCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim() || !campMessage.trim()) return;

    sendBroadcastCampaign({
      name: campName || 'Новая рассылка',
      channel: campChannel,
      type: campType,
      title: campTitle,
      message: campMessage,
      audience: campAudience,
      recipientCount: 4280,
    });

    setCampTitle('');
    setCampMessage('');
    setCampName('');
  };

  const handleConfirmReject = () => {
    if (rejectModalRevId) {
      rejectReview(rejectModalRevId, rejectReason);
      setRejectModalRevId(null);
    }
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-2 backdrop-blur-md duration-150 sm:p-4">
      <div className="relative my-auto flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0f1118] shadow-2xl">
        {/* Filament-inspired Dark Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#161824] p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ccff00] text-sm font-black text-black">
              CVL
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <span>Панель управления платформой</span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                  FilamentPHP v3
                </span>
              </div>
              <div className="text-[11px] text-neutral-400">
                Каталог, модерация отзывов, рассылки, промокоды и пользователи
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsAdminOpen(false)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-neutral-300 transition-colors hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-[#12141d] p-3">
          {[
            { id: 'catalog', label: `Товары (${products.length})`, icon: <Layers className="h-4 w-4" /> },
            { id: 'reviews', label: `Отзывы (${reviews.length})`, icon: <MessageSquare className="h-4 w-4" /> },
            { id: 'news', label: `Новости (${news.length})`, icon: <Newspaper className="h-4 w-4" /> },
            { id: 'campaigns', label: `Рассылки (${campaigns.length})`, icon: <Bell className="h-4 w-4" /> },
            { id: 'codes', label: `Коды генераций (${codes.length})`, icon: <KeyRound className="h-4 w-4" /> },
            { id: 'orders', label: `Заказы (${orders.length})`, icon: <ShoppingBag className="h-4 w-4" /> },
            { id: 'users', label: 'Пользователи', icon: <Users className="h-4 w-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setAdminTab(t.id as any)}
              className={`flex h-btn cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-bold whitespace-nowrap transition-all ${
                adminTab === t.id
                  ? 'bg-[#ccff00] text-black shadow-md'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {/* ================= SECTION: CATALOG ================= */}
          {adminTab === 'catalog' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Управление каталогом продукции</h3>
                  <div className="text-xs text-neutral-400">Статусы: Черновик • Опубликован • Скрыт • Архивирован</div>
                </div>

                <button
                  onClick={() => setIsNewProductOpen(true)}
                  className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-[#ccff00] px-4 text-xs font-bold text-black transition-colors hover:bg-[#d6ff1a]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить товар</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141620]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-neutral-300">
                    <thead className="border-b border-white/10 bg-white/5 text-[11px] font-bold text-neutral-400 uppercase">
                      <tr>
                        <th className="p-3">Товар</th>
                        <th className="p-3">Артикул</th>
                        <th className="p-3">Размер</th>
                        <th className="p-3">Подрамник</th>
                        <th className="p-3">Цвета</th>
                        <th className="p-3">Цена</th>
                        <th className="p-3">Статус</th>
                        <th className="p-3 text-right">Действия</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {products.map((p) => (
                        <tr key={p.id} className="transition-colors hover:bg-white/5">
                          <td className="flex items-center gap-2.5 p-3">
                            <img src={p.images[0]} alt="" className="h-8 w-8 rounded-lg object-cover" />
                            <span className="max-w-[180px] truncate font-bold text-white">{p.name}</span>
                          </td>
                          <td className="p-3 font-mono text-neutral-400">{p.article}</td>
                          <td className="p-3 font-semibold text-white">{p.size}</td>
                          <td className="p-3">{p.subframe}</td>
                          <td className="p-3 font-mono text-[#ccff00]">{p.colorCount}</td>
                          <td className="p-3 font-mono font-bold text-white">{p.price} ₽</td>
                          <td className="p-3">
                            <select
                              value={p.status}
                              onChange={(e) => handleProductStatusChange(p.id, e.target.value as ItemStatus)}
                              className={`cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-bold outline-none ${
                                p.status === 'Опубликован'
                                  ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-400'
                                  : p.status === 'Черновик'
                                    ? 'border-amber-500/30 bg-amber-500/20 text-amber-400'
                                    : p.status === 'Скрыт'
                                      ? 'border-sky-500/30 bg-sky-500/20 text-sky-400'
                                      : 'border-white/10 bg-neutral-800 text-neutral-400'
                              }`}
                            >
                              <option value="Опубликован">Опубликован</option>
                              <option value="Черновик">Черновик</option>
                              <option value="Скрыт">Скрыт</option>
                              <option value="Архивирован">Архивирован</option>
                            </select>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => {
                                setProducts((prev) => prev.filter((item) => item.id !== p.id));
                                showToast(`Товар «${p.name}» удален`, 'info');
                              }}
                              className="rounded p-1 text-neutral-500 transition-colors hover:text-rose-400"
                              title="Удалить"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= SECTION: REVIEWS MODERATION ================= */}
          {adminTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-bold text-white">Модерация отзывов пользователей</h3>
                  <div className="text-xs text-neutral-400">
                    Одобренные отзывы немедленно отображаются в карточке товара
                  </div>
                </div>

                {/* Filter buttons */}
                <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 p-1">
                  {(['all', 'на модерации', 'одобрен', 'отклонен'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setReviewFilter(st)}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                        reviewFilter === st ? 'bg-[#ccff00] text-black shadow-md' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {st === 'all' ? 'Все отзывы' : st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReviews.length === 0 ? (
                <div className="rounded-2xl bg-[#141620] p-10 text-center text-xs text-neutral-400">
                  Отзывов в выбранной категории нет
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex flex-col justify-between space-y-3 rounded-2xl border border-white/10 bg-[#141620] p-4"
                    >
                      <div className="flex flex-col justify-between gap-2 border-b border-white/5 pb-2 sm:flex-row sm:items-center">
                        <div>
                          <span className="text-xs font-bold text-white">{rev.authorName}</span>
                          <span className="ml-2 text-[11px] text-neutral-500">на товар: «{rev.productName}»</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-amber-400">★ {rev.rating}/5</span>
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                              rev.status === 'одобрен'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : rev.status === 'на модерации'
                                  ? 'bg-amber-500/20 text-amber-400'
                                  : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {rev.status}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-neutral-300">{rev.text}</p>
                      {rev.rejectReason && (
                        <div className="text-[11px] text-rose-400 italic">Причина отклонения: {rev.rejectReason}</div>
                      )}

                      <div className="flex items-center justify-between border-t border-white/5 pt-2">
                        <span className="text-[10px] text-neutral-500">{rev.date}</span>
                        <div className="flex items-center gap-2">
                          {rev.status !== 'одобрен' && (
                            <button
                              onClick={() => approveReview(rev.id)}
                              className="flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Одобрить</span>
                            </button>
                          )}
                          {rev.status !== 'отклонен' && (
                            <button
                              onClick={() => setRejectModalRevId(rev.id)}
                              className="flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-950 px-3 py-1 text-xs font-bold text-rose-200 hover:bg-rose-900"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              <span>Отклонить</span>
                            </button>
                          )}
                          <button
                            onClick={() => deleteReview(rev.id)}
                            className="p-1 text-neutral-400 hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= SECTION: CODES ================= */}
          {adminTab === 'codes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">8-значные коды доступа к генератору</h3>
                  <div className="text-xs text-neutral-400">Каждый код привязан к формату (30×40 или 40×50)</div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={codeSize}
                    onChange={(e) => setCodeSize(e.target.value as any)}
                    className="h-input rounded-xl border border-white/10 bg-[#141620] px-3 text-xs font-bold text-white outline-none"
                  >
                    <option value="30×40">Формат 30×40</option>
                    <option value="40×50">Формат 40×50</option>
                  </select>

                  <button
                    onClick={handleCreateCode}
                    className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-[#ccff00] px-4 text-xs font-bold text-black hover:bg-[#d6ff1a]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Сгенерировать код</span>
                  </button>
                </div>
              </div>

              {/* Codes Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {codes.map((c) => (
                  <div
                    key={c.code}
                    className="flex flex-col justify-between space-y-2 rounded-2xl border border-white/10 bg-[#141620] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-lg font-black tracking-wider text-[#ccff00]">{c.code}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          c.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : c.status === 'exhausted'
                              ? 'bg-neutral-800 text-neutral-400'
                              : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>

                    <div className="flex justify-between text-xs text-neutral-300">
                      <span>Формат: {c.size} см</span>
                      <span className="font-mono text-white">
                        Остаток: {c.remainingLimit} / {c.totalLimit}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-white/5 pt-1 text-[10px] text-neutral-500">
                      <span>Создан: {c.createdAt}</span>
                      <span>Использован: {c.usedByUsers.length} пользователями</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= SECTION: CAMPAIGNS ================= */}
          {adminTab === 'campaigns' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Form */}
              <form
                onSubmit={handleSendCampaign}
                className="space-y-4 rounded-2xl border border-white/10 bg-[#141620] p-5"
              >
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Bell className="h-4 w-4 text-[#ccff00]" />
                  <span>Создать рассылку уведомлений</span>
                </h3>

                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Название кампании</label>
                  <input
                    type="text"
                    required
                    value={campName}
                    onChange={(e) => setCampName(e.target.value)}
                    placeholder="Например: Скидка 20% к праздникам"
                    className="h-input w-full rounded-xl border border-white/10 bg-black/40 px-3 input-text text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-neutral-400">Канал доставки</label>
                    <select
                      value={campChannel}
                      onChange={(e) => setCampChannel(e.target.value as any)}
                      className="h-input w-full rounded-xl border border-white/10 bg-black/40 px-2.5 text-xs text-white outline-none"
                    >
                      <option value="push">Push-уведомление</option>
                      <option value="in-app">In-app сообщение</option>
                      <option value="SMS">SMS-рассылка</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-neutral-400">Тип рассылки</label>
                    <select
                      value={campType}
                      onChange={(e) => setCampType(e.target.value as any)}
                      className="h-input w-full rounded-xl border border-white/10 bg-black/40 px-2.5 text-xs text-white outline-none"
                    >
                      <option value="реклама">Рекламная (нужен opt-in)</option>
                      <option value="сервисное">Сервисная (всем)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Заголовок</label>
                  <input
                    type="text"
                    required
                    value={campTitle}
                    onChange={(e) => setCampTitle(e.target.value)}
                    placeholder="Новинки палитр уже доступны!"
                    className="h-input w-full rounded-xl border border-white/10 bg-black/40 px-3 input-text text-white outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Текст сообщения</label>
                  <textarea
                    required
                    rows={3}
                    value={campMessage}
                    onChange={(e) => setCampMessage(e.target.value)}
                    placeholder="Создайте уникальную картину по фото с палитрой Океан..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/40 p-2.5 input-text text-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex h-btn w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#ccff00] text-xs font-bold text-black hover:bg-[#d6ff1a]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Отправить рассылку</span>
                </button>
              </form>

              {/* History */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white">История отправленных рассылок</h3>
                <div className="max-h-[380px] space-y-2 overflow-y-auto pr-1">
                  {campaigns.map((camp) => (
                    <div
                      key={camp.id}
                      className="space-y-1 rounded-xl border border-white/10 bg-[#141620] p-3.5 text-xs"
                    >
                      <div className="flex justify-between font-bold text-white">
                        <span>{camp.name}</span>
                        <span className="font-mono text-[10px] text-[#ccff00] uppercase">{camp.channel}</span>
                      </div>
                      <div className="font-semibold text-neutral-300">{camp.title}</div>
                      <p className="text-[11px] text-neutral-400">{camp.message}</p>
                      <div className="flex justify-between pt-1 text-[10px] text-neutral-500">
                        <span>{camp.sentDate}</span>
                        <span>{camp.recipientCount} получателей</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= SECTION: USERS ================= */}
          {adminTab === 'users' && currentUser && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white">База зарегистрированных пользователей</h3>
              <div className="space-y-4 rounded-2xl border border-white/10 bg-[#141620] p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-[#ccff00] to-emerald-400 font-bold text-black">
                      {currentUser.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{currentUser.name}</div>
                      <div className="font-mono text-xs text-neutral-400">
                        {currentUser.phone} • {currentUser.email}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                      {currentUser.status}
                    </span>
                    <div className="mt-1 text-[10px] text-neutral-500">Регистрация: {currentUser.registrationDate}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-2 text-xs text-neutral-300 sm:grid-cols-4">
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <span className="block text-[10px] text-neutral-400">Бонусы лояльности:</span>
                    <span className="font-mono font-bold text-[#ccff00]">{currentUser.bonusPoints} баллов</span>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <span className="block text-[10px] text-neutral-400">Генераций по фото:</span>
                    <span className="font-mono font-bold text-white">{currentUser.successfulGenerations} шт.</span>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <span className="block text-[10px] text-neutral-400">Согласие ПДн (152-ФЗ):</span>
                    <span className="font-bold text-emerald-400">Зафиксировано</span>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <span className="block text-[10px] text-neutral-400">Маркетинг рассылки:</span>
                    <span className={currentUser.consentMarketing ? 'font-bold text-emerald-400' : 'text-neutral-500'}>
                      {currentUser.consentMarketing ? 'Разрешено' : 'Запрещено'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= SECTION: ORDERS ================= */}
          {adminTab === 'orders' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white">Управление заказами интернет-магазина</h3>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141620]">
                <table className="w-full text-left text-xs text-neutral-300">
                  <thead className="border-b border-white/10 bg-white/5 text-[11px] font-bold text-neutral-400 uppercase">
                    <tr>
                      <th className="p-3">№ Заказа</th>
                      <th className="p-3">Дата</th>
                      <th className="p-3">Получатель</th>
                      <th className="p-3">Товары</th>
                      <th className="p-3">Сумма</th>
                      <th className="p-3">Оплата</th>
                      <th className="p-3">Статус заказа</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="transition-colors hover:bg-white/5">
                        <td className="p-3 font-mono font-bold text-[#ccff00]">#{ord.orderNumber}</td>
                        <td className="p-3 text-neutral-400">{ord.date}</td>
                        <td className="p-3 font-medium text-white">{ord.recipientName}</td>
                        <td className="max-w-[160px] truncate p-3">
                          {ord.items.map((i) => i.product.name).join(', ')}
                        </td>
                        <td className="p-3 font-mono font-bold text-white">{ord.finalAmount} ₽</td>
                        <td className="p-3">{ord.paymentMethod}</td>
                        <td className="p-3">
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                            {ord.orderStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reject reason modal */}
      {rejectModalRevId && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm space-y-4 rounded-3xl border border-rose-500/30 bg-[#161822] p-5">
            <h4 className="text-sm font-bold text-white">Укажите причину отклонения отзыва</h4>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black p-2.5 input-text text-white outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setRejectModalRevId(null)}
                className="h-btn flex-1 rounded-xl bg-white/10 text-xs text-white"
              >
                Отмена
              </button>
              <button
                onClick={handleConfirmReject}
                className="h-btn flex-1 rounded-xl bg-rose-600 text-xs font-bold text-white"
              >
                Отклонить отзыв
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Product Modal */}
      {isNewProductOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-md space-y-4 rounded-3xl border border-white/20 bg-[#161822] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="text-sm font-bold text-white">Добавить товар в каталог</h4>
              <button onClick={() => setIsNewProductOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] text-neutral-400">Название картины</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Алмазная картина «Северное Сияние»"
                  className="h-input w-full rounded-xl border border-white/10 bg-black px-3 input-text text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Артикул</label>
                  <input
                    type="text"
                    required
                    value={newProdArticle}
                    onChange={(e) => setNewProdArticle(e.target.value)}
                    placeholder="CVL-AURORA-08"
                    className="h-input w-full rounded-xl border border-white/10 bg-black px-3 input-text text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Цена (₽)</label>
                  <input
                    type="number"
                    required
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(Number(e.target.value))}
                    className="h-input w-full rounded-xl border border-white/10 bg-black px-3 input-text text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Размер</label>
                  <select
                    value={newProdSize}
                    onChange={(e) => setNewProdSize(e.target.value as any)}
                    className="h-input w-full rounded-xl border border-white/10 bg-black px-3 text-xs text-white outline-none"
                  >
                    <option value="30×40">30×40</option>
                    <option value="40×50">40×50</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Подрамник</label>
                  <select
                    value={newProdSubframe}
                    onChange={(e) => setNewProdSubframe(e.target.value as any)}
                    className="h-input w-full rounded-xl border border-white/10 bg-black px-3 text-xs text-white outline-none"
                  >
                    <option value="На подрамнике">На подрамнике</option>
                    <option value="Без подрамника">Без подрамника</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Цветов страз</label>
                  <input
                    type="number"
                    value={newProdColors}
                    onChange={(e) => setNewProdColors(Number(e.target.value))}
                    className="h-input w-full rounded-xl border border-white/10 bg-black px-3 input-text text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">Статус публикации</label>
                  <select
                    value={newProdStatus}
                    onChange={(e) => setNewProdStatus(e.target.value as any)}
                    className="h-input w-full rounded-xl border border-white/10 bg-black px-3 text-xs text-white outline-none"
                  >
                    <option value="Опубликован">Опубликован</option>
                    <option value="Черновик">Черновик</option>
                    <option value="Скрыт">Скрыт</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewProductOpen(false)}
                  className="h-btn flex-1 rounded-xl bg-white/10 text-xs text-white"
                >
                  Отмена
                </button>
                <button type="submit" className="h-btn flex-1 rounded-xl bg-[#ccff00] text-xs font-bold text-black">
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
