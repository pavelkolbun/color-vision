import type { Metadata } from 'next';
import { LegalPlaceholder } from '../../components/LegalPlaceholder';
import { LEGAL_PAGES } from '../../lib/legalPages';

const page = LEGAL_PAGES[2];

export const metadata: Metadata = { title: page.title };

export default function PersonalDataPage() {
  return <LegalPlaceholder title={page.title} />;
}
