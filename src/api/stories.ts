// Сторис: GET /v1/stories (превью), GET /v1/stories/{id} (со слайдами). Публичные; с токеном бэкенд учитывает is_viewed.
import { request } from './http';

export interface StoryPreview {
  id: string;
  title: string;
  coverUrl: string;
  isViewed: boolean;
}

export interface StorySlide {
  id: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  durationMs: number;
  title: string | null;
  body: string | null;
  buttonText: string | null;
  actionUrl: string | null;
}

export interface Story extends StoryPreview {
  slides: StorySlide[];
}

// В контракте id/duration — string, фактически приходят числа; текстовые поля слайда бывают null.
interface StoryPreviewResource {
  id: number | string;
  title: string | null;
  cover_url: string;
  is_viewed: boolean;
}

interface StorySlideResource {
  id: number | string;
  media_type: string;
  media_url: string;
  duration_seconds: number | string | null;
  title: string | null;
  body: string | null;
  button_text: string | null;
  action_url: string | null;
}

interface StoryResource extends StoryPreviewResource {
  slides: StorySlideResource[];
}

const DEFAULT_SLIDE_SECONDS = 5;

const text = (v: string | null | undefined) => v?.trim() || null;

function toPreview(s: StoryPreviewResource): StoryPreview {
  return { id: String(s.id), title: s.title?.trim() ?? '', coverUrl: s.cover_url, isViewed: !!s.is_viewed };
}

function toSlide(s: StorySlideResource): StorySlide {
  const seconds = Number(s.duration_seconds);
  return {
    id: String(s.id),
    mediaType: s.media_type === 'video' ? 'video' : 'image',
    mediaUrl: s.media_url,
    durationMs: (seconds > 0 ? seconds : DEFAULT_SLIDE_SECONDS) * 1000,
    title: text(s.title),
    body: text(s.body),
    buttonText: text(s.button_text),
    actionUrl: text(s.action_url),
  };
}

/** Активные сторис в порядке бэкенда. */
export async function getStories(): Promise<StoryPreview[]> {
  const res = await request<StoryPreviewResource[]>('/v1/stories');
  return (res ?? []).map(toPreview);
}

/** Сторис со слайдами; слайды без медиа отбрасываются. */
export async function getStory(id: string): Promise<Story> {
  const res = await request<StoryResource>(`/v1/stories/${encodeURIComponent(id)}`);
  return { ...toPreview(res), slides: (res.slides ?? []).filter((s) => s.media_url).map(toSlide) };
}
