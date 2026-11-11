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

  const [adminTab, setAdminTab] = useState<
    'catalog' | 'reviews' | 'news' | 'campaigns' | 'users' | 'codes' | 'orders'
  >('catalog');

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
  const filteredReviews = reviews.filter((r) =>
    reviewFilter === 'all' ? true : r.status === reviewFilter
  );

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
    setProducts((prev) =>
      prev.map((p) => (p.id === prodId ? { ...p, status: newStatus } : p))
    );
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="relative w-full max-w-6xl bg-[#0f1118] border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Filament-inspired Dark Header */}
        <div className="p-4 sm:p-5 bg-[#161824] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#ccff00] text-black font-black flex items-center justify-center text-sm">
              CVL
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Панель управления платформой</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono font-bold">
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
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-3 bg-[#12141d] border-b border-white/10 overflow-x-auto no-scrollbar">
          {[
            { id: 'catalog', label: `Товары (${products.length})`, icon: <Layers className="w-4 h-4" /> },
            { id: 'reviews', label: `Отзывы (${reviews.length})`, icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'news', label: `Новости (${news.length})`, icon: <Newspaper className="w-4 h-4" /> },
            { id: 'campaigns', label: `Рассылки (${campaigns.length})`, icon: <Bell className="w-4 h-4" /> },
            { id: 'codes', label: `Коды генераций (${codes.length})`, icon: <KeyRound className="w-4 h-4" /> },
            { id: 'orders', label: `Заказы (${orders.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
            { id: 'users', label: 'Пользователи', icon: <Users className="w-4 h-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setAdminTab(t.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                adminTab === t.id
                  ? 'bg-[#ccff00] text-black shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-neutral-300'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* ================= SECTION: CATALOG ================= */}
          {adminTab === 'catalog' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Управление каталогом продукции</h3>
                  <div className="text-xs text-neutral-400">
                    Статусы: Черновик • Опубликован • Скрыт • Архивирован
                  </div>
                </div>

                <button
                  onClick={() => setIsNewProductOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#ccff00] text-black font-bold text-xs flex items-center gap-1.5 hover:bg-[#d6ff1a] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Добавить товар</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#141620]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-neutral-300">
                    <thead className="bg-white/5 text-[11px] uppercase font-bold text-neutral-400 border-b border-white/10">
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
                        <tr key={p.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-3 flex items-center gap-2.5">
                            <img src={p.images[0]} alt="" className="w-8 h-8 rounded-lg object-cover" />
                            <span className="font-bold text-white max-w-[180px] truncate">{p.name}</span>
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
                              className={`text-[11px] font-bold px-2 py-1 rounded-lg border outline-none cursor-pointer ${
                                p.status === 'Опубликован'
                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                  : p.status === 'Черновик'
                                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                  : p.status === 'Скрыт'
                                  ? 'bg-sky-500/20 text-sky-400 border-sky-500/30'
                                  : 'bg-neutral-800 text-neutral-400 border-white/10'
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
                              className="p-1 rounded text-neutral-500 hover:text-rose-400 transition-colors"
                              title="Удалить"
                            >
                              <Trash2 className="w-4 h-4" />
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">Модерация отзывов пользователей</h3>
                  <div className="text-xs text-neutral-400">
                    Одобренные отзывы немедленно отображаются в карточке товара
                  </div>
                </div>

                {/* Filter buttons */}
                <div className="flex items-center gap-1.5 p-1 bg-white/5 rounded-xl border border-white/10">
                  {(['all', 'на модерации', 'одобрен', 'отклонен'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setReviewFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        reviewFilter === st ? 'bg-[#ccff00] text-black shadow-md' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {st === 'all' ? 'Все отзывы' : st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReviews.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#141620] text-center text-xs text-neutral-400">
                  Отзывов в выбранной категории нет
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-2xl bg-[#141620] border border-white/10 space-y-3 flex flex-col justify-between"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/5">
                        <div>
                          <span className="font-bold text-white text-xs">{rev.authorName}</span>
                          <span className="text-neutral-500 text-[11px] ml-2">на товар: «{rev.productName}»</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-amber-400 font-bold">★ {rev.rating}/5</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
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

                      <p className="text-xs text-neutral-300 leading-relaxed">{rev.text}</p>
                      {rev.rejectReason && (
                        <div className="text-[11px] text-rose-400 italic">Причина отклонения: {rev.rejectReason}</div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <span className="text-[10px] text-neutral-500">{rev.date}</span>
                        <div className="flex items-center gap-2">
                          {rev.status !== 'одобрен' && (
                            <button
                              onClick={() => approveReview(rev.id)}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Одобрить</span>
                            </button>
                          )}
                          {rev.status !== 'отклонен' && (
                            <button
                              onClick={() => setRejectModalRevId(rev.id)}
                              className="px-3 py-1 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-500/30 font-bold text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Отклонить</span>
                            </button>
                          )}
                          <button
                            onClick={() => deleteReview(rev.id)}
                            className="p-1 text-neutral-400 hover:text-white"
                          >
                            <Trash2 className="w-4 h-4" />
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
                    className="bg-[#141620] text-xs font-bold text-white px-3 py-2 rounded-xl border border-white/10 outline-none"
                  >
                    <option value="30×40">Формат 30×40</option>
                    <option value="40×50">Формат 40×50</option>
                  </select>

                  <button
                    onClick={handleCreateCode}
                    className="px-4 py-2 rounded-xl bg-[#ccff00] text-black font-bold text-xs flex items-center gap-1.5 hover:bg-[#d6ff1a] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Сгенерировать код</span>
                  </button>
                </div>
              </div>

              {/* Codes Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {codes.map((c) => (
                  <div
                    key={c.code}
                    className="p-4 rounded-2xl bg-[#141620] border border-white/10 space-y-2 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-mono font-black text-[#ccff00] tracking-wider">{c.code}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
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

                    <div className="text-xs text-neutral-300 flex justify-between">
                      <span>Формат: {c.size} см</span>
                      <span className="font-mono text-white">
                        Остаток: {c.remainingLimit} / {c.totalLimit}
                      </span>
                    </div>

                    <div className="text-[10px] text-neutral-500 pt-1 border-t border-white/5 flex justify-between">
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Form */}
              <form onSubmit={handleSendCampaign} className="p-5 rounded-2xl bg-[#141620] border border-white/10 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#ccff00]" />
                  <span>Создать рассылку уведомлений</span>
                </h3>

                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Название кампании</label>
                  <input
                    type="text"
                    required
                    value={campName}
                    onChange={(e) => setCampName(e.target.value)}
                    placeholder="Например: Скидка 20% к праздникам"
                    className="w-full py-2 px-3 rounded-xl bg-black/40 text-white text-xs border border-white/10 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-neutral-400 block mb-1">Канал доставки</label>
                    <select
                      value={campChannel}
                      onChange={(e) => setCampChannel(e.target.value as any)}
                      className="w-full py-2 px-2.5 rounded-xl bg-black/40 text-white text-xs border border-white/10 outline-none"
                    >
                      <option value="push">Push-уведомление</option>
                      <option value="in-app">In-app сообщение</option>
                      <option value="SMS">SMS-рассылка</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-neutral-400 block mb-1">Тип рассылки</label>
                    <select
                      value={campType}
                      onChange={(e) => setCampType(e.target.value as any)}
                      className="w-full py-2 px-2.5 rounded-xl bg-black/40 text-white text-xs border border-white/10 outline-none"
                    >
                      <option value="реклама">Рекламная (нужен opt-in)</option>
                      <option value="сервисное">Сервисная (всем)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Заголовок</label>
                  <input
                    type="text"
                    required
                    value={campTitle}
                    onChange={(e) => setCampTitle(e.target.value)}
                    placeholder="Новинки палитр уже доступны!"
                    className="w-full py-2 px-3 rounded-xl bg-black/40 text-white text-xs border border-white/10 outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Текст сообщения</label>
                  <textarea
                    required
                    rows={3}
                    value={campMessage}
                    onChange={(e) => setCampMessage(e.target.value)}
                    placeholder="Создайте уникальную картину по фото с палитрой Океан..."
                    className="w-full p-2.5 rounded-xl bg-black/40 text-white text-xs border border-white/10 outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#ccff00] text-black font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#d6ff1a] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Отправить рассылку</span>
                </button>
              </form>

              {/* History */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white">История отправленных рассылок</h3>
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {campaigns.map((camp) => (
                    <div key={camp.id} className="p-3.5 rounded-xl bg-[#141620] border border-white/10 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-white">
                        <span>{camp.name}</span>
                        <span className="font-mono text-[#ccff00] uppercase text-[10px]">{camp.channel}</span>
                      </div>
                      <div className="text-neutral-300 font-semibold">{camp.title}</div>
                      <p className="text-[11px] text-neutral-400">{camp.message}</p>
                      <div className="text-[10px] text-neutral-500 pt-1 flex justify-between">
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
              <div className="p-5 rounded-2xl bg-[#141620] border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#ccff00] to-emerald-400 text-black font-bold flex items-center justify-center">
                      {currentUser.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">{currentUser.name}</div>
                      <div className="text-xs text-neutral-400 font-mono">{currentUser.phone} • {currentUser.email}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold">
                      {currentUser.status}
                    </span>
                    <div className="text-[10px] text-neutral-500 mt-1">Регистрация: {currentUser.registrationDate}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5 text-xs text-neutral-300">
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-[10px] text-neutral-400 block">Бонусы лояльности:</span>
                    <span className="font-mono font-bold text-[#ccff00]">{currentUser.bonusPoints} баллов</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-[10px] text-neutral-400 block">Генераций по фото:</span>
                    <span className="font-mono font-bold text-white">{currentUser.successfulGenerations} шт.</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-[10px] text-neutral-400 block">Согласие ПДн (152-ФЗ):</span>
                    <span className="text-emerald-400 font-bold">Зафиксировано</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-[10px] text-neutral-400 block">Маркетинг рассылки:</span>
                    <span className={currentUser.consentMarketing ? 'text-emerald-400 font-bold' : 'text-neutral-500'}>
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
              <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#141620]">
                <table className="w-full text-left text-xs text-neutral-300">
                  <thead className="bg-white/5 text-[11px] uppercase font-bold text-neutral-400 border-b border-white/10">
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
                      <tr key={ord.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#ccff00]">#{ord.orderNumber}</td>
                        <td className="p-3 text-neutral-400">{ord.date}</td>
                        <td className="p-3 font-medium text-white">{ord.recipientName}</td>
                        <td className="p-3 max-w-[160px] truncate">
                          {ord.items.map((i) => i.product.name).join(', ')}
                        </td>
                        <td className="p-3 font-mono font-bold text-white">{ord.finalAmount} ₽</td>
                        <td className="p-3">{ord.paymentMethod}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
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
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-[#161822] border border-rose-500/30 rounded-3xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-white">Укажите причину отклонения отзыва</h4>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-black text-white text-xs border border-white/10 outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setRejectModalRevId(null)}
                className="flex-1 py-2 rounded-xl bg-white/10 text-white text-xs"
              >
                Отмена
              </button>
              <button
                onClick={handleConfirmReject}
                className="flex-1 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs"
              >
                Отклонить отзыв
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Product Modal */}
      {isNewProductOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-[#161822] border border-white/20 rounded-3xl p-6 space-y-4 my-auto">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h4 className="text-sm font-bold text-white">Добавить товар в каталог</h4>
              <button onClick={() => setIsNewProductOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="text-[11px] text-neutral-400 block mb-1">Название картины</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Алмазная картина «Северное Сияние»"
                  className="w-full py-2 px-3 rounded-xl bg-black text-white text-xs border border-white/10 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Артикул</label>
                  <input
                    type="text"
                    required
                    value={newProdArticle}
                    onChange={(e) => setNewProdArticle(e.target.value)}
                    placeholder="CVL-AURORA-08"
                    className="w-full py-2 px-3 rounded-xl bg-black text-white text-xs border border-white/10 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Цена (₽)</label>
                  <input
                    type="number"
                    required
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(Number(e.target.value))}
                    className="w-full py-2 px-3 rounded-xl bg-black text-white text-xs border border-white/10 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Размер</label>
                  <select
                    value={newProdSize}
                    onChange={(e) => setNewProdSize(e.target.value as any)}
                    className="w-full py-2 px-3 rounded-xl bg-black text-white text-xs border border-white/10 outline-none"
                  >
                    <option value="30×40">30×40</option>
                    <option value="40×50">40×50</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Подрамник</label>
                  <select
                    value={newProdSubframe}
                    onChange={(e) => setNewProdSubframe(e.target.value as any)}
                    className="w-full py-2 px-3 rounded-xl bg-black text-white text-xs border border-white/10 outline-none"
                  >
                    <option value="На подрамнике">На подрамнике</option>
                    <option value="Без подрамника">Без подрамника</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Цветов страз</label>
                  <input
                    type="number"
                    value={newProdColors}
                    onChange={(e) => setNewProdColors(Number(e.target.value))}
                    className="w-full py-2 px-3 rounded-xl bg-black text-white text-xs border border-white/10 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Статус публикации</label>
                  <select
                    value={newProdStatus}
                    onChange={(e) => setNewProdStatus(e.target.value as any)}
                    className="w-full py-2 px-3 rounded-xl bg-black text-white text-xs border border-white/10 outline-none"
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
                  className="flex-1 py-2 rounded-xl bg-white/10 text-white text-xs"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#ccff00] text-black font-bold text-xs"
                >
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
