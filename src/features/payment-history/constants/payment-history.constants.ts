export const PAYMENT_FEE_TYPE = {
  fullPayment: 1,
  partiallyExempt: 2,
  fullyExempt: 3,
} as const;

export const PAYMENT_STATUS = {
  paid: 1,
  partially: 2,
  unpaid: 3,
  exempt: 4,
  late: 5,
} as const;

export const PAYMENT_FILTER_PARAMS = {
  group: 'group',
  level: 'level',
  grade: 'grade',
  subject: 'subject',
  teacher: 'teacher',
  feeType: 'feeType',
  status: 'paymentStatus',
  exempt: 'exempt',
} as const;

export const DEFAULT_BASIC_PRICE = 200;
