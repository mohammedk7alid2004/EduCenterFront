import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { LIST_PARAMS } from '@/shared/constants';
import { PERMISSIONS } from '@/app/config';
import { useListControls, useOnline, usePermission } from '@/shared/hooks';
import { Button, Icon, ManagementList } from '@/shared/components';
import {
  PAYMENT_FEE_TYPE,
  PAYMENT_FILTER_PARAMS,
  PAYMENT_STATUS,
  PaymentFormModal,
  PaymentHistoryFilters,
  PaymentHistoryTable,
  ViewPaymentHistoryModal,
  usePaymentHistories,
  type PaymentFormMode,
  type PaymentHistoryDto,
} from '@/features/payment-history';

export function PaymentHistoryPage(): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const [params, setParams] = useSearchParams();
  const can = usePermission();
  const online = useOnline();

  const onlyExempted = params.get(PAYMENT_FILTER_PARAMS.exempt) === 'true';
  const group = params.get(PAYMENT_FILTER_PARAMS.group) ?? '';
  const level = params.get(PAYMENT_FILTER_PARAMS.level) ?? '';
  const grade = level ? (params.get(PAYMENT_FILTER_PARAMS.grade) ?? '') : '';
  const subject = params.get(PAYMENT_FILTER_PARAMS.subject) ?? '';
  const teacher = params.get(PAYMENT_FILTER_PARAMS.teacher) ?? '';
  const feeType = !onlyExempted
    ? (Object.values(PAYMENT_FEE_TYPE)
        .map(String)
        .find((value) => value === params.get(PAYMENT_FILTER_PARAMS.feeType)) ?? '')
    : '';
  const status = !onlyExempted
    ? (Object.values(PAYMENT_STATUS)
        .map(String)
        .find((value) => value === params.get(PAYMENT_FILTER_PARAMS.status)) ?? '')
    : '';

  const filters = {
    ...controls.filters,
    groupId: group || undefined,
    levelId: level || undefined,
    gradeId: grade || undefined,
    subjectId: subject || undefined,
    teacherId: teacher || undefined,
    feeType: feeType ? Number(feeType) : undefined,
    status: status ? Number(status) : undefined,
    onlyExempted: onlyExempted || undefined,
  };

  const query = usePaymentHistories(filters);
  const [modalState, setModalState] = useState<{
    mode: PaymentFormMode;
    record: PaymentHistoryDto | null;
  } | null>(null);
  const [viewing, setViewing] = useState<PaymentHistoryDto | null>(null);

  function changeFilter(
    key: 'group' | 'level' | 'grade' | 'subject' | 'teacher' | 'feeType' | 'status',
    value: string,
  ) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(PAYMENT_FILTER_PARAMS[key], value);
      else next.delete(PAYMENT_FILTER_PARAMS[key]);
      next.delete(LIST_PARAMS.page);
      if (key === 'level') next.delete(PAYMENT_FILTER_PARAMS.grade);
      if (key === 'subject') next.delete(PAYMENT_FILTER_PARAMS.teacher);
      return next;
    });
  }

  function toggleExemptMode(enable: boolean) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (enable) {
        next.set(PAYMENT_FILTER_PARAMS.exempt, 'true');
        next.delete(PAYMENT_FILTER_PARAMS.feeType);
        next.delete(PAYMENT_FILTER_PARAMS.status);
      } else {
        next.delete(PAYMENT_FILTER_PARAMS.exempt);
      }
      next.delete(LIST_PARAMS.page);
      return next;
    });
  }

  return (
    <>
      <ManagementList
        title={t(onlyExempted ? 'paymentHistory.exemptTitle' : 'paymentHistory.title')}
        description={t(
          onlyExempted ? 'paymentHistory.exemptDescription' : 'paymentHistory.description',
        )}
        createLabel={t('paymentHistory.payFees')}
        controls={controls}
        statusFilter={false}
        canCreate={!onlyExempted && can(PERMISSIONS.paymentHistory.payFees)}
        totalCount={query.data?.totalCount ?? 0}
        totalPages={Math.max(1, query.data?.totalPages ?? 1)}
        loading={query.isPending}
        fetching={query.isFetching}
        error={query.error}
        filterActive={Boolean(group || level || grade || subject || teacher || feeType || status)}
        onBack={onlyExempted ? () => toggleExemptMode(false) : undefined}
        onRetry={() => void query.refetch()}
        onCreate={() => setModalState({ mode: 'payFees', record: null })}
        headerActions={
          can(PERMISSIONS.paymentHistory.changeStatus) ? (
            <Button
              type="button"
              variant="ghost"
              disabled={!online}
              onClick={() => setModalState({ mode: 'changeStatus', record: null })}
              className="h-[43px] rounded-[10px] border border-primary/40 bg-card font-normal text-primary hover:bg-primary/5"
            >
              <Icon name="paymentHistory" className="size-4" />
              {t('paymentHistory.changeStatus')}
            </Button>
          ) : undefined
        }
        searchActions={
          !onlyExempted ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => toggleExemptMode(true)}
              className="h-[43px] rounded-[10px] border border-muted bg-card font-normal text-foreground hover:border-primary/40 hover:text-primary"
            >
              <Icon name="userCheck" className="size-4" />
              {t('paymentHistory.fullyExempted')}
            </Button>
          ) : undefined
        }
        filterContent={
          <PaymentHistoryFilters
            group={group}
            level={level}
            grade={grade}
            subject={subject}
            teacher={teacher}
            feeType={feeType}
            status={status}
            onlyExempted={onlyExempted}
            onChange={changeFilter}
            onClear={() =>
              setParams((current) => {
                const next = new URLSearchParams(current);
                for (const key of Object.values(PAYMENT_FILTER_PARAMS)) {
                  if (key !== PAYMENT_FILTER_PARAMS.exempt) next.delete(key);
                }
                next.delete(LIST_PARAMS.page);
                return next;
              })
            }
          />
        }
      >
        <PaymentHistoryTable
          rows={query.data?.items ?? []}
          startIndex={(controls.page - 1) * controls.pageSize}
          onlyExempted={onlyExempted}
          onView={setViewing}
        />
      </ManagementList>

      {modalState && (
        <PaymentFormModal
          mode={modalState.mode}
          record={modalState.record}
          onClose={() => setModalState(null)}
        />
      )}

      {viewing && (
        <ViewPaymentHistoryModal
          id={viewing.id}
          onClose={() => setViewing(null)}
          onPayFees={(record) => {
            setViewing(null);
            setModalState({ mode: 'payFees', record });
          }}
          onChangeStatus={(record) => {
            setViewing(null);
            setModalState({ mode: 'changeStatus', record });
          }}
        />
      )}
    </>
  );
}
