import type { Metadata } from 'next';
import { LegalPlaceholder } from '../../components/LegalPlaceholder';
import { LEGAL_PAGES } from '../../lib/legalPages';

const page = LEGAL_PAGES[1];

export const metadata: Metadata = { title: page.title };

export default function TermsPage() {
  return <LegalPlaceholder title={page.title} />;
}
