'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Bot,
  Camera,
  FileText,
  Headphones,
  ImageIcon,
  Loader2,
  Paperclip,
  Plus,
  SendHorizontal,
  X,
} from 'lucide-react';
import {
  getSupportChat,
  getSupportMessages,
  sendSupportMessage,
  SUPPORT_MAX_ATTACHMENTS,
  SUPPORT_MAX_FILE_BYTES,
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_ACCEPT,
  isAllowedSupportFile,
  type SupportMessage,
} from '../../api/support';
import { ApiError } from '../../api/http';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';

const POLL_MS = 10_000;

const time = (m: SupportMessage) => (m.createdAt ? Date.parse(m.createdAt) || 0 : 0);

/** Слияние по id (новые версии заменяют старые) и сортировка по времени. */
function merge(prev: SupportMessage[], next: SupportMessage[]): SupportMessage[] {
  const byId = new Map(prev.map((m) => [m.id, m]));
  next.forEach((m) => byId.set(m.id, m));
  return [...byId.values()].sort((a, b) => time(a) - time(b));
}

const sameGroup = (a?: SupportMessage, b?: SupportMessage) => !!a && !!b && a.author === b.author && a.name === b.name;

const Avatar: React.FC<{ message: SupportMessage }> = ({ message }) => (
  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700">
    {message.author === 'bot' ? <Bot className="h-5 w-5" /> : <Headphones className="h-5 w-5" />}
  </div>
);

const Bubble: React.FC<{ message: SupportMessage; showName: boolean; isLast: boolean }> = ({
  message,
  showName,
  isLast,
}) => {
  const own = message.author === 'user';
  return (
    <div
      className={`max-w-[85%] space-y-1 rounded-2xl px-4 py-2.5 ${own ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-900'} ${
        own ? (isLast ? 'rounded-br-md' : '') : isLast ? 'rounded-bl-md' : ''
      }`}
      title={message.createdAt ? new Date(message.createdAt).toLocaleString('ru-RU') : undefined}
    >
      {showName && message.name && <div className="text-sm font-bold">{message.name}</div>}
      {message.body && <p className="text-sm leading-5 break-words whitespace-pre-wrap">{message.body}</p>}
      {message.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {message.attachments.map((a, i) =>
            a.isImage ? (
              <a key={i} href={a.url} target="_blank" rel="noopener noreferrer">
                <img src={a.url} alt={a.name} className="h-32 max-w-full rounded-xl object-cover" />
              </a>
            ) : (
              <a
                key={i}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex max-w-full items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50"
              >
                <Paperclip className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{a.name}</span>
              </a>
            ),
          )}
        </div>
      )}
    </div>
  );
};

/** Превью выбранного файла до отправки; object URL освобождается при удалении. */
const PendingFile: React.FC<{ file: File; onRemove: () => void }> = ({ file, onRemove }) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return (
    <div className="relative flex h-14 max-w-40 items-center gap-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 pr-7 pl-1 text-xs text-slate-700">
      {url ? (
        <img src={url} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
      ) : (
        <FileText className="ml-2 h-5 w-5 shrink-0 text-purple-600" />
      )}
      <span className="truncate">{file.name}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Убрать ${file.name}`}
        className="absolute top-1 right-1 cursor-pointer rounded-full p-0.5 text-slate-400 hover:text-slate-700"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

/** Чат с поддержкой: история с подгрузкой, опрос новых сообщений, текст + до 5 вложений. */
export const SupportChat: React.FC = () => {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | LoadError>('loading');
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [olderError, setOlderError] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [canCapture, setCanCapture] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // Как прокручивать после обновления списка: вниз, сохранить позицию (подгрузка старых) или не трогать.
  const scrollIntent = useRef<{ kind: 'bottom' } | { kind: 'keep'; fromBottom: number } | null>(null);

  const nearBottom = () => {
    const el = listRef.current;
    return !el || el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const chat = await getSupportChat();
      scrollIntent.current = { kind: 'bottom' };
      setMessages(merge([], chat.messages));
      setCursor(chat.nextCursor);
      setLoadState('ready');
    } catch (e) {
      setLoadState(toLoadError(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Опрос: только при открытой вкладке и загруженном чате; при возврате на вкладку — сразу. Ошибки опроса молча пропускаем.
  const ready = loadState === 'ready';
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    const poll = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const chat = await getSupportChat();
        if (!alive) return;
        setMessages((prev) => {
          const next = merge(prev, chat.messages);
          if (next.length !== prev.length && nearBottom()) scrollIntent.current = { kind: 'bottom' };
          return next;
        });
      } catch {
        /* следующая попытка через POLL_MS */
      }
    };
    const id = window.setInterval(poll, POLL_MS);
    const onVisible = () => document.visibilityState === 'visible' && poll();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [ready]);

  useLayoutEffect(() => {
    const el = listRef.current;
    const intent = scrollIntent.current;
    if (!el || !intent) return;
    el.scrollTop = intent.kind === 'bottom' ? el.scrollHeight : el.scrollHeight - intent.fromBottom;
    scrollIntent.current = null;
  }, [messages]);

  useEffect(() => {
    setCanCapture(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [menuOpen]);

  const loadOlder = async () => {
    if (!cursor || loadingOlder) return;
    setLoadingOlder(true);
    setOlderError(null);
    try {
      const page = await getSupportMessages(cursor);
      const el = listRef.current;
      scrollIntent.current = { kind: 'keep', fromBottom: el ? el.scrollHeight - el.scrollTop : 0 };
      setMessages((prev) => merge(prev, page.messages));
      setCursor(page.nextCursor);
    } catch (e) {
      setOlderError(toLoadError(e).message);
    } finally {
      setLoadingOlder(false);
    }
  };

  const addFiles = (list: FileList | null) => {
    setMenuOpen(false);
    if (!list?.length) return;
    const picked = Array.from(list);
    const badType = picked.filter((f) => !isAllowedSupportFile(f));
    const tooBig = picked.filter((f) => isAllowedSupportFile(f) && f.size > SUPPORT_MAX_FILE_BYTES);
    const ok = picked.filter((f) => isAllowedSupportFile(f) && f.size <= SUPPORT_MAX_FILE_BYTES);
    const room = SUPPORT_MAX_ATTACHMENTS - files.length;
    setFiles((prev) => [...prev, ...ok.slice(0, room)]);
    if (badType.length)
      setSendError(
        `Формат не поддерживается: ${badType.map((f) => f.name).join(', ')}. Можно JPG, PNG, HEIC, MP4 и MOV.`,
      );
    else if (tooBig.length) setSendError('Файл больше 50 МБ — выберите файл поменьше.');
    else if (ok.length > room) setSendError(`Можно приложить не больше ${SUPPORT_MAX_ATTACHMENTS} файлов.`);
    else setSendError(null);
  };

  const removeFile = (index: number) => {
    setFiles((p) => p.filter((_, j) => j !== index));
    setSendError(null);
  };

  const canSend = !sending && (draft.trim().length > 0 || files.length > 0);

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    setSendError(null);
    try {
      const msg = await sendSupportMessage(draft, files);
      scrollIntent.current = { kind: 'bottom' };
      setMessages((prev) => merge(prev, [msg]));
      setDraft('');
      setFiles([]);
    } catch (e) {
      // Laravel склеивает ошибки в message («… (and 1 more error)») — берём первую из errors.
      setSendError(e instanceof ApiError ? e.firstError() : toLoadError(e).message);
    } finally {
      setSending(false);
    }
  };

  if (loadState !== 'ready' && loadState !== 'loading') {
    return <LoadErrorBox error={loadState} title="Не удалось загрузить чат" onRetry={load} />;
  }

  const menuItems = [
    ...(canCapture ? [{ id: 'camera', label: 'Сделать фото', icon: Camera, ref: cameraRef }] : []),
    { id: 'gallery', label: 'Добавить из галереи', icon: ImageIcon, ref: galleryRef },
    { id: 'file', label: 'Добавить файл', icon: FileText, ref: fileRef },
  ];

  return (
    <div className="flex h-[min(720px,calc(100dvh-220px))] min-h-[460px] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white">
      <div ref={listRef} className="flex flex-1 [scrollbar-width:thin] flex-col gap-3 overflow-y-auto p-4 sm:p-6">
        {loadState === 'loading' ? (
          <div className="m-auto flex items-center gap-2 text-sm font-bold text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            Загружаем чат…
          </div>
        ) : (
          <>
            {/* Пустое место сверху прижимает сообщения к полю ввода, как в приложении. */}
            <div className="flex-1" />
            {cursor && (
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={loadOlder}
                  disabled={loadingOlder}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-50 disabled:cursor-wait"
                >
                  {loadingOlder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Показать предыдущие сообщения
                </button>
                {olderError && <span className="text-xs text-red-600">{olderError}</span>}
              </div>
            )}
            {messages.length === 0 && (
              <p className="text-center text-sm text-slate-500">Напишите вопрос — менеджер поддержки ответит здесь.</p>
            )}
            {messages.map((m, i) => {
              const first = !sameGroup(messages[i - 1], m);
              const last = !sameGroup(m, messages[i + 1]);
              const own = m.author === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex items-end gap-2 ${own ? 'justify-end' : ''} ${first ? '' : '-mt-1.5'}`}
                >
                  {!own && (last ? <Avatar message={m} /> : <div className="w-10 shrink-0" />)}
                  <Bubble message={m} showName={first} isLast={last} />
                </div>
              );
            })}
          </>
        )}
      </div>

      <div className="space-y-2 border-t border-slate-100 p-4 sm:px-6">
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {files.map((f, i) => (
              <PendingFile key={`${f.name}-${i}`} file={f} onRemove={() => removeFile(i)} />
            ))}
          </div>
        )}
        {sendError && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">{sendError}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-end gap-2 rounded-[28px] border border-input-border bg-white py-2 pr-2 pl-5 focus-within:border-purple-400"
        >
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (sendError) setSendError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            maxLength={SUPPORT_MESSAGE_MAX_LENGTH}
            placeholder="Введите сообщение"
            disabled={loadState !== 'ready'}
            aria-label="Сообщение в поддержку"
            className="field-sizing-content max-h-36 min-h-10 flex-1 resize-none bg-transparent py-2 input-text text-slate-900 outline-none placeholder:text-placeholder"
          />

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              disabled={loadState !== 'ready' || files.length >= SUPPORT_MAX_ATTACHMENTS}
              aria-label="Прикрепить"
              aria-expanded={menuOpen}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-purple-700 hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className={`h-6 w-6 transition-transform ${menuOpen ? 'rotate-45' : ''}`} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 bottom-12 z-10 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1">
                {menuItems.map(({ id, label, icon: Icon, ref }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => ref.current?.click()}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm text-slate-900 hover:bg-slate-50"
                  >
                    <Icon className="h-5 w-5 text-icon-muted" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {canSend && (
            <button
              type="submit"
              aria-label="Отправить"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-purple-600 text-white hover:bg-purple-700"
            >
              <SendHorizontal className="h-5 w-5" />
            </button>
          )}
          {sending && (
            <div className="flex h-10 w-10 items-center justify-center text-purple-600">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          )}
        </form>

        {/* value сбрасываем, чтобы повторный выбор того же файла снова вызвал onChange */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => (addFiles(e.target.files), (e.target.value = ''))}
        />
        <input
          ref={galleryRef}
          type="file"
          accept={SUPPORT_ACCEPT}
          multiple
          hidden
          onChange={(e) => (addFiles(e.target.files), (e.target.value = ''))}
        />
        <input
          ref={fileRef}
          accept={SUPPORT_ACCEPT}
          type="file"
          multiple
          hidden
          onChange={(e) => (addFiles(e.target.files), (e.target.value = ''))}
        />
      </div>
    </div>
  );
};
