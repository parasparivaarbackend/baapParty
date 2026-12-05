import PageHeader from '@/components/PageHeader';
import ENewsSection from '@/components/ENewsSection';
import CtaBanner from '@/components/CtaBanner';
import { getT } from '@/lib/i18n-server';

export const metadata = {
  title: 'eNews — Bharatiya Avijit Aawaz Party',
  description:
    'Newspaper cuttings and press coverage of Bharatiya Avijit Aawaz Party (BAAP Party) conferences, rallies and events.',
};

export default async function ENewsPage() {
  const { t } = await getT();
  return (
    <>
      <PageHeader eyebrow={t('In the Press')} title={t('e-News')} crumb={t('eNews')} />
      <ENewsSection />
      <CtaBanner />
    </>
  );
}
