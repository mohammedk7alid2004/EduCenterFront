import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useCenterBrand } from '@/features/system-management';
import { useInvoice } from '../queries/invoices.queries';
import { InvoiceDocument } from './invoice-document';

/**
 * Renders the invoice alone on the page and opens the browser's print dialog, so "Save as PDF"
 * prints the invoice and nothing from the dashboard.
 */
export function InvoicePrint({ id, onDone }: { id: string; onDone: () => void }) {
  const query = useInvoice(id);
  const brand = useCenterBrand();

  useEffect(() => {
    const after = () => onDone();
    window.addEventListener('afterprint', after);
    return () => window.removeEventListener('afterprint', after);
  }, [onDone]);

  useEffect(() => {
    if (!query.data) return;
    const timer = window.setTimeout(() => window.print(), 300);
    return () => window.clearTimeout(timer);
  }, [query.data]);

  return createPortal(
    <div id="invoice-print-root" className="invoice-print-root bg-card p-6 text-primary">
      {query.data && <InvoiceDocument details={query.data} brand={brand.data} print />}
    </div>,
    document.body,
  );
}
