import { useTranslation } from 'react-i18next';
import { useCenterBrand } from '@/features/system-management';
import { ErrorState, LoadingState, Modal } from '@/shared/components';
import { useInvoice } from '../queries/invoices.queries';
import { InvoiceDocument } from './invoice-document';

export function InvoicePreview({ id, onClose }: { id: string; onClose: () => void }) {
  const { t } = useTranslation();
  const query = useInvoice(id);
  const brand = useCenterBrand();

  return (
    <Modal title={t('invoices.preview')} icon="invoice" onClose={onClose}>
      {query.isPending && <LoadingState />}
      {query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
      {query.data && <InvoiceDocument details={query.data} brand={brand.data} />}
    </Modal>
  );
}
