import { useTranslation } from 'react-i18next';
import { useCenterBrand } from '@/features/system-management';
import { ErrorState, LoadingState, Modal } from '@/shared/components';
import { useInvoice } from '../queries/invoices.queries';
import {
  formatInvoiceDate,
  formatInvoiceMoney,
  formatInvoiceWeekday,
  repetitionLabels,
} from '../utils/invoices.format';

function InvoiceTable({
  headers,
  rows,
  footer,
}: {
  headers: string[];
  rows: string[][];
  footer: string[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-primary/40">
      <table className="w-full table-fixed text-start text-xs text-primary">
        <thead className="bg-primary text-card">
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="p-2 text-start font-medium sm:p-3">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...values]) => (
            <tr key={label} className="border-b border-primary/30">
              <th scope="row" className="p-2 text-start font-normal sm:px-3">
                {label}
              </th>
              {values.map((value, index) => (
                <td key={index} className="break-words p-2 sm:px-3">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-primary/10 font-semibold">
          <tr>
            <th scope="row" className="p-2 text-start sm:px-3">
              {footer[0]}
            </th>
            {footer.slice(1).map((value, index) => (
              <td key={index} className="break-words p-2 sm:px-3">
                {value}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function InvoicePreview({ id, onClose }: { id: string; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const query = useInvoice(id);
  const brand = useCenterBrand();
  const language = i18n.language;
  const money = (amount: number) => formatInvoiceMoney(amount, language);
  const count = new Intl.NumberFormat(language);
  const percent = new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 2 });
  const details = query.data;
  const centerShare = details?.breakdown.centerPercentage;
  const centerPercent = centerShare == null ? null : centerShare / 100;
  const centerAmount = details?.breakdown.centerAmount ?? null;

  return (
    <Modal title={t('invoices.preview')} icon="invoice" onClose={onClose}>
      {query.isPending && <LoadingState />}
      {query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
      {details && (
        <article className="flex min-h-[34rem] flex-col gap-7 bg-card p-3 shadow-lg sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <img
              src={brand.data?.invoiceLogoUrl || '/logo-3m2a.svg'}
              alt={t('app.logo')}
              className={`h-10 max-w-32 object-contain ${brand.data?.invoiceLogoUrl ? '' : 'rounded-lg bg-primary px-2 py-1'}`}
            />
            <div className="min-w-0 text-end">
              <h3 className="font-semibold text-primary">{t('invoices.documentTitle')}</h3>
              <p className="break-all text-sm font-medium">
                {t('invoices.number', { number: details.invoice.number })}
              </p>
              <p className="text-xs text-muted">
                {t('invoices.issuedOn', {
                  date: formatInvoiceDate(details.invoice.createdAt, language),
                })}
              </p>
            </div>
          </div>

          <div className="space-y-1 text-xs text-primary">
            <p className="font-medium">
              {t('invoices.dateRange', {
                range: t('invoices.dateInterval', {
                  from: formatInvoiceDate(details.invoice.fromDate, language),
                  to: formatInvoiceDate(details.invoice.toDate, language),
                }),
              })}
            </p>
            <p>{t(repetitionLabels[details.invoice.repetition])}</p>
            {details.breakdown.groupName && <p>{details.breakdown.groupName}</p>}
            {details.breakdown.weekdays.length > 0 && (
              <p>
                {details.breakdown.weekdays
                  .map((day) => formatInvoiceWeekday(day, language))
                  .join(' · ')}
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
            {[
              [t('invoices.issuedBy'), details.breakdown.issuedBy],
              [t('invoices.groupCount'), count.format(details.breakdown.groupCount)],
              [t('invoices.attending'), count.format(details.breakdown.attending)],
              [t('invoices.absent'), count.format(details.breakdown.absent)],
              [t('invoices.excused'), count.format(details.breakdown.excused)],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt className="font-medium text-primary">{label}</dt>
                    <dd className="mt-1 text-muted">{value}</dd>
                  </div>
                ),
            )}
          </dl>

          <InvoiceTable
            headers={[t('invoices.feeType'), t('invoices.studentCount'), t('invoices.amount')]}
            rows={details.breakdown.fees.map((fee) => [
              t(`paymentHistory.feeTypes.${fee.feeType}`),
              count.format(fee.studentCount),
              money(fee.amount),
            ])}
            footer={[t('invoices.total'), '', money(details.invoice.total)]}
          />

          <InvoiceTable
            headers={[t('invoices.share'), t('invoices.percentage'), t('invoices.amount')]}
            rows={[
              [
                t('invoices.center'),
                centerPercent === null ? '—' : percent.format(centerPercent),
                centerAmount === null ? '—' : money(centerAmount),
              ],
              [
                t('invoices.teacher'),
                centerPercent === null ? '—' : percent.format(1 - centerPercent),
                centerAmount === null ? '—' : money(details.invoice.total - centerAmount),
              ],
            ]}
            footer={[t('invoices.total'), percent.format(1), money(details.invoice.total)]}
          />
          {centerPercent === null && (
            <p className="-mt-4 text-xs text-muted">{t('invoices.splitUnavailable')}</p>
          )}

          {brand.data?.mainPhoneNumber && (
            <p className="mt-auto pt-2 text-xs text-muted">
              {t('invoices.phone', { number: brand.data.mainPhoneNumber })}
            </p>
          )}
        </article>
      )}
    </Modal>
  );
}
