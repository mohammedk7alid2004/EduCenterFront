import { useTranslation } from 'react-i18next';
import type { CenterSettings } from '@/features/system-management';
import {
  formatInvoiceAmount,
  formatInvoiceDate,
  formatInvoicePercent,
  formatInvoiceWeekday,
  repetitionLabels,
} from '../utils/invoices.format';
import type { InvoiceDetails } from '../types/invoices.types';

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
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full table-fixed border-collapse text-xs text-primary">
        <thead className="bg-primary text-card">
          <tr>
            {headers.map((header, index) => (
              <th
                key={header}
                scope="col"
                className={`px-3 py-2.5 text-start font-medium ${index === 0 ? 'w-[42%]' : ''}`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-border">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="break-words px-3 py-2.5">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t border-border bg-table font-semibold">
          <tr>
            {footer.map((cell, index) => (
              <td key={index} className="break-words px-3 py-2.5">
                {cell}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function InvoiceField({
  label,
  value,
  labelClassName = '',
}: {
  label: string;
  value: string;
  labelClassName?: string;
}) {
  return (
    <div className="min-w-0">
      <dt className={`text-[11px] text-muted ${labelClassName}`}>{label}</dt>
      <dd className="mt-1 break-words font-medium">{value}</dd>
    </div>
  );
}

export function InvoiceDocument({
  details,
  brand,
  print = false,
}: {
  details: InvoiceDetails;
  brand?: CenterSettings;
  print?: boolean;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const breakdown = details.breakdown;
  const count = new Intl.NumberFormat(language);
  const centerShare = breakdown.centerPercentage;
  const centerAmount = breakdown.centerAmount;
  const splitAvailable = centerShare !== null && centerAmount !== null;
  const weekdays = (breakdown.weekdays ?? [])
    .map((day) => formatInvoiceWeekday(day, language))
    .join(' - ');
  const assistant = breakdown.issuedBy ?? null;
  const superAdmin = breakdown.superAdmin ?? null;
  const reference = breakdown.reference ?? null;
  const notSet = t('invoices.notSet');

  return (
    <article
      className={`flex flex-col gap-5 bg-card p-4 text-primary ${print ? 'invoice-print' : 'shadow-lg sm:p-6'}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <img
          src={brand?.invoiceLogoUrl || '/logo-3m2a.svg'}
          alt={t('app.logo')}
          className={`h-9 max-w-28 object-contain ${brand?.invoiceLogoUrl ? '' : 'rounded-lg bg-primary px-2 py-1'}`}
        />
        <div className="min-w-0 text-end">
          <h3 className="text-lg font-semibold">{t('invoices.documentTitle')}</h3>
          <p className="mt-2 break-all text-xs font-semibold">
            {t('invoices.documentNumber', { number: details.invoice.number })}
          </p>
          <p className="mt-1 text-[11px] text-muted">
            {t('invoices.issuedOn', { date: formatInvoiceDate(details.invoice.createdAt) })}
          </p>
          {reference && (
            <p className="mt-1 text-[11px] text-muted">{t('invoices.reference', { reference })}</p>
          )}
        </div>
      </header>

      <div className="space-y-1 text-xs">
        <p className="font-medium">
          {t('invoices.dateRange', {
            // Keep the range in reading order inside Arabic text.
            range: `\u2066${t('invoices.dateInterval', {
              from: formatInvoiceDate(details.invoice.fromDate),
              to: formatInvoiceDate(details.invoice.toDate),
            })}\u2069`,
          })}
        </p>
        <p className="text-[11px] text-muted">
          {[breakdown.groupName, weekdays, t(repetitionLabels[details.invoice.repetition])]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>

      {(assistant || superAdmin) && (
        <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          {assistant && <InvoiceField label={t('invoices.document.assistant')} value={assistant} />}
          {superAdmin && (
            <InvoiceField label={t('invoices.document.superAdmin')} value={superAdmin} />
          )}
        </dl>
      )}

      <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
        <InvoiceField
          label={t('invoices.document.groups')}
          value={count.format(breakdown.groupCount)}
          labelClassName="min-h-8 leading-tight"
        />
        <InvoiceField
          label={t('invoices.document.attending')}
          value={count.format(breakdown.attending)}
          labelClassName="min-h-8 leading-tight"
        />
        <InvoiceField
          label={t('invoices.document.absent')}
          value={count.format(breakdown.absent)}
          labelClassName="min-h-8 leading-tight"
        />
        <InvoiceField
          label={t('invoices.document.excused')}
          value={count.format(breakdown.excused)}
          labelClassName="min-h-8 leading-tight"
        />
      </dl>

      <InvoiceTable
        headers={[
          t('invoices.document.feeType'),
          t('invoices.document.students'),
          t('invoices.document.price'),
        ]}
        rows={breakdown.fees.map((fee) => [
          fee.case
            ? t(`invoices.feeCases.${fee.case}`)
            : t(`paymentHistory.feeTypes.${fee.feeType}`),
          count.format(fee.studentCount),
          formatInvoiceAmount(fee.amount, language),
        ])}
        footer={[t('invoices.total'), '', formatInvoiceAmount(details.invoice.total, language)]}
      />

      <InvoiceTable
        headers={[
          t('invoices.document.type'),
          t('invoices.document.percentage'),
          t('invoices.document.price'),
        ]}
        rows={[
          [
            t('invoices.document.superAdmin'),
            splitAvailable ? formatInvoicePercent(centerShare, language) : notSet,
            splitAvailable ? formatInvoiceAmount(centerAmount, language) : notSet,
          ],
          [
            t('invoices.teacher'),
            splitAvailable ? formatInvoicePercent(100 - centerShare, language) : notSet,
            splitAvailable ? formatInvoiceAmount(details.invoice.total - centerAmount, language) : notSet,
          ],
        ]}
        footer={[
          t('invoices.total'),
          formatInvoicePercent(100, language),
          formatInvoiceAmount(details.invoice.total, language),
        ]}
      />
      {!splitAvailable && (
        <p className="-mt-3 text-xs text-muted">{t('invoices.splitUnavailable')}</p>
      )}

      {brand?.mainPhoneNumber && (
        <p className="mt-auto pt-2 text-[11px] text-muted">
          {t('invoices.document.phone', { number: brand.mainPhoneNumber })}
        </p>
      )}
    </article>
  );
}
