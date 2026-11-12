import type { Metadata } from 'next';
import { LegalDocumentPage } from '../../components/LegalDocumentPage';
import { LEGAL_PAGES } from '../../lib/legalPages';

const page = LEGAL_PAGES.marketingConsent;

export const metadata: Metadata = { title: page.title };
// Актуальная ссылка из API на каждый запрос (сам ответ API кешируется в getLegalLinks).
export const dynamic = 'force-dynamic';

export default function MarketingConsentPage() {
  return <LegalDocumentPage pageKey="marketingConsent" />;
}
