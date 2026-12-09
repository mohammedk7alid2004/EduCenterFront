import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { Icon } from '@/shared/components';
import { usePermission } from '@/shared/hooks';
import { usePaymentHistories } from '@/features/payment-history';
import { formatCurrencyEgp, getPaymentStatusClasses } from '@/features/payment-history/utils';
import { studentLocalizedName } from '../utils';
import type { StudentDto } from '../types';

function StudentFees({ student }: { student: StudentDto }): JSX.Element {
  const { t } = useTranslation();
  const can = usePermission();
  const currency = t('paymentHistory.currency');
  const allowed = can(PERMISSIONS.paymentHistory.read);
  const query = usePaymentHistories(
    { pageNumber: 1, pageSize: 5, studentId: student.id },
    allowed,
  );
  const rows = query.data?.items ?? [];

  if (!allowed) return <p className="text-sm text-muted">{student.fees || t('students.empty.fees')}</p>;
  if (query.isPending) return <p className="text-sm text-muted">{t('common.loading')}</p>;
  if (rows.length === 0) return <p className="text-sm text-muted">{t('students.empty.fees')}</p>;

  return (
    <ul className="space-y-3 text-sm">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium">{t(`paymentHistory.feeTypes.${row.feeType}`)}</span>
          <span
            className={`inline-flex rounded-lg border px-2.5 py-0.5 text-xs ${getPaymentStatusClasses(row.status)}`}
          >
            {t(`paymentHistory.statuses.${row.status}`)}
          </span>
          <bdi className="text-muted">
            {formatCurrencyEgp(row.paidAmount, currency)} / {formatCurrencyEgp(row.basicPrice, currency)}
          </bdi>
          {row.feeType === 2 && (
            <span className="text-xs text-muted">
              {t('paymentHistory.fields.exemptionAmount')}:{' '}
              <bdi>
                {formatCurrencyEgp(
                  row.exemptionAmount ?? Math.max(0, row.basicPrice - row.paidAmount),
                  currency,
                )}
              </bdi>
              {row.exemptionBearer
                ? ` · ${t(`paymentHistory.exemptionBearers.${row.exemptionBearer}`)}`
                : ''}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
export function StudentRelatedSummary({ student }: { student: StudentDto }): JSX.Element {
  const { t, i18n } = useTranslation();
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
      {(
        [
          { key: 'subjects', icon: 'graduationCap' },
          { key: 'groups', icon: 'users' },
        ] as const
      ).map((section) => (
        <section key={section.key}>
          <h3 className="mb-4 flex items-center gap-3 font-semibold">
            <span className="grid size-9 place-items-center rounded-xl bg-iconSurface text-primary">
              <Icon name={section.icon} className="size-5" />
            </span>
            {t(`students.${section.key}`)}
          </h3>
          {student[section.key]?.length ? (
            <ol className="list-inside list-decimal space-y-3 text-sm">
              {student[section.key].map((item) => (
                <li key={item.id}>
                  {studentLocalizedName(item.name, i18n.language) || t('common.noValue')}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted">{t(`students.empty.${section.key}`)}</p>
          )}
        </section>
      ))}
      <section>
        <h3 className="mb-4 flex items-center gap-3 font-semibold">
          <span className="grid size-9 place-items-center rounded-xl bg-iconSurface text-primary">
            <Icon name="payment" className="size-5" />
          </span>
          {t('students.fees')}
        </h3>
        <StudentFees student={student} />
      </section>
    </div>
  );
}
