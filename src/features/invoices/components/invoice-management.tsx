import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PERMISSIONS } from '@/app/config';
import {
  Button,
  EmptyState,
  FeedbackDialog,
  Icon,
  ManagementList,
  useConfirm,
} from '@/shared/components';
import { LIST_PARAMS, ROUTES } from '@/shared/constants';
import { useListControls, usePermission } from '@/shared/hooks';
import { INVOICE_COVER, INVOICE_PARTY, INVOICE_REPETITION } from '../constants/invoices.constants';
import { useInvoices } from '../queries/invoices.queries';
import { useDeleteInvoice } from '../commands/invoices.commands';
import {
  formatInvoiceDate,
  formatInvoiceMoney,
  partyLabels,
  repetitionLabels,
} from '../utils/invoices.format';
import { InvoiceForm } from './invoice-form';
import { InvoicePreview } from './invoice-preview';
import { InvoicePrint } from './invoice-print';

export function InvoiceManagement(): JSX.Element {
  const { t, i18n } = useTranslation();
  const controls = useListControls();
  const navigate = useNavigate();
  const can = usePermission();
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);
  const [saved, setSaved] = useState(false);
  const [viewingId, setViewingId] = useState<string>();
  const [printingId, setPrintingId] = useState<string>();
  const removeInvoice = useDeleteInvoice();
  const { confirm, dialog } = useConfirm();
  const repetition = Object.values(INVOICE_REPETITION).find(
    (value) => String(value) === params.get(LIST_PARAMS.repetition),
  );
  const party = Object.values(INVOICE_PARTY).find(
    (value) => String(value) === params.get(LIST_PARAMS.party),
  );
  const query = useInvoices({ ...controls.filters, repetition, party });
  const invoices = query.data?.items ?? [];

  function filterBy(key: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete(LIST_PARAMS.page);
      return next;
    });
  }

  return (
    <>
      <ManagementList
        title={t('nav.invoices')}
        description={t('invoices.description')}
        createLabel={t('invoices.create')}
        canCreate={can(PERMISSIONS.invoices.create)}
        controls={controls}
        loading={query.isPending}
        fetching={query.isFetching}
        error={query.error}
        totalCount={query.data?.totalCount ?? 0}
        totalPages={Math.max(query.data?.totalPages ?? 1, 1)}
        onRetry={() => void query.refetch()}
        onBack={() =>
          navigate(can(PERMISSIONS.paymentHistory.read) ? ROUTES.paymentHistory : ROUTES.dashboard)
        }
        onCreate={() => setCreating(true)}
        statusFilter={false}
        filterActive={Boolean(repetition || party)}
        searchPlaceholder={t('invoices.search')}
        filterContent={
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="invoice-filter-repetition" className="text-sm">
              {t('invoices.repetition')}
            </label>
            <select
              id="invoice-filter-repetition"
              value={repetition ?? ''}
              onChange={(event) => filterBy(LIST_PARAMS.repetition, event.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="">{t('common.all')}</option>
              {Object.values(INVOICE_REPETITION).map((value) => (
                <option key={value} value={value}>
                  {t(repetitionLabels[value])}
                </option>
              ))}
            </select>
            <label htmlFor="invoice-filter-party" className="text-sm">
              {t('invoices.party')}
            </label>
            <select
              id="invoice-filter-party"
              value={party ?? ''}
              onChange={(event) => filterBy(LIST_PARAMS.party, event.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="">{t('common.all')}</option>
              {Object.values(INVOICE_PARTY).map((value) => (
                <option key={value} value={value}>
                  {t(partyLabels[value])}
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                filterBy(LIST_PARAMS.repetition, '');
                filterBy(LIST_PARAMS.party, '');
              }}
            >
              {t('common.clearFilters')}
            </Button>
          </div>
        }
      >
        {!invoices.length ? (
          <EmptyState />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {invoices.map((invoice) => (
              <li
                key={invoice.id}
                className="min-w-0 rounded-3xl border border-primary/40 bg-card p-3 shadow-md"
              >
                <div className="relative">
                  <img
                    src={INVOICE_COVER}
                    alt=""
                    loading="lazy"
                    className="aspect-[2/1] w-full rounded-2xl bg-iconSurface object-cover"
                  />
                  <details
                    className="group absolute end-2 top-2"
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget))
                        event.currentTarget.open = false;
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        event.currentTarget.open = false;
                        event.currentTarget.querySelector('summary')?.focus();
                      }
                    }}
                  >
                    <summary
                      aria-label={t('invoices.actions', { number: invoice.number })}
                      className="grid size-7 cursor-pointer list-none place-items-center rounded-full bg-primary text-card [&::-webkit-details-marker]:hidden"
                    >
                      <Icon name="more" className="size-4" />
                    </summary>
                    <div className="absolute end-0 top-full z-10 mt-1 flex min-w-40 flex-col gap-1 rounded-lg border border-border bg-card p-1 text-sm shadow-lg">
                      <button
                        type="button"
                        onClick={(event) => {
                          const menu = event.currentTarget.closest('details');
                          menu?.querySelector('summary')?.focus();
                          menu?.removeAttribute('open');
                          setViewingId(invoice.id);
                        }}
                        className="flex items-center gap-2 whitespace-nowrap rounded-md p-2 text-start hover:bg-subtle"
                      >
                        <Icon name="eye" className="size-4" /> {t('common.view')}
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          const menu = event.currentTarget.closest('details');
                          menu?.querySelector('summary')?.focus();
                          menu?.removeAttribute('open');
                          setPrintingId(invoice.id);
                        }}
                        className="flex items-center gap-2 whitespace-nowrap rounded-md p-2 text-start hover:bg-subtle"
                      >
                        <Icon name="pdfFile" className="size-4" /> {t('invoices.print')}
                      </button>
                      {can(PERMISSIONS.invoices.delete) && (
                        <button
                          type="button"
                          onClick={(event) => {
                            const menu = event.currentTarget.closest('details');
                            menu?.querySelector('summary')?.focus();
                            menu?.removeAttribute('open');
                            confirm({
                              title: t('invoices.deleteTitle'),
                              description: t('invoices.deleteDescription', {
                                number: invoice.number,
                              }),
                              variant: 'danger',
                              successTitle: t('invoices.deleted'),
                              successDescription: t('invoices.deletedDescription'),
                              onConfirm: async () => {
                                await removeInvoice.mutateAsync(invoice.id);
                              },
                            });
                          }}
                          className="flex items-center gap-2 whitespace-nowrap rounded-md p-2 text-start text-danger hover:bg-danger/10"
                        >
                          <Icon name="trash" className="size-4" /> {t('common.delete')}
                        </button>
                      )}
                    </div>
                  </details>
                </div>
                <p className="mt-3 truncate text-sm font-semibold" title={invoice.number}>
                  {t('invoices.number', { number: invoice.number })}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {t('invoices.issuedOn', {
                    date: formatInvoiceDate(invoice.createdAt),
                  })}
                </p>
                <p className="mt-1 truncate text-xs text-muted">
                  {[t(partyLabels[invoice.party]), invoice.teacherName]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className="mt-2 text-xs font-semibold">
                  {t('invoices.cardTotal', {
                    amount: formatInvoiceMoney(invoice.total, i18n.language),
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </ManagementList>
      {creating && (
        <InvoiceForm
          onClose={() => setCreating(false)}
          onSuccess={() => {
            setCreating(false);
            controls.setPage(1);
            setSaved(true);
          }}
        />
      )}
      {saved && (
        <FeedbackDialog
          title={t('invoices.create')}
          description={t('invoices.created')}
          onClose={() => setSaved(false)}
        />
      )}
      {viewingId && <InvoicePreview id={viewingId} onClose={() => setViewingId(undefined)} />}
      {printingId && <InvoicePrint id={printingId} onDone={() => setPrintingId(undefined)} />}
      {dialog}
    </>
  );
}
