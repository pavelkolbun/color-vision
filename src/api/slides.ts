// Слайды промо-баннеров: GET /v1/slides?placement=home. Публичный эндпоинт.
// В локальном doc/api.json его пока нет — поля сняты с фактического ответа бэкенда.
import { request } from './http';

export type SlidePlacement = 'home';

export interface Slide {
  id: string;
  title: string;
  highlightedTitle: string | null;
  description: string | null;
  imageUrl: string;
  buttonText: string | null;
  buttonLink: string | null;
}

interface SlideResource {
  id: number | string;
  placement: string;
  title: string | null;
  highlighted_title: string | null;
  description: string | null;
  image_url: string | null;
  button_text: string | null;
  button_link: string | null;
}

const text = (v: string | null | undefined) => v?.trim() || null;

function toSlide(s: SlideResource): Slide {
  return {
    id: String(s.id),
    title: s.title?.trim() ?? '',
    highlightedTitle: text(s.highlighted_title),
    description: text(s.description),
    imageUrl: s.image_url,
    buttonText: text(s.button_text),
    buttonLink: text(s.button_link),
  };
}

/** Активные слайды размещения в порядке бэкенда; слайды без картинки отбрасываются. */
export async function getSlides(placement: SlidePlacement = 'home'): Promise<Slide[]> {
  const res = await request<SlideResource[]>(`/v1/slides?placement=${placement}`);
  return (res ?? []).filter((s) => s.image_url).map(toSlide);
}
