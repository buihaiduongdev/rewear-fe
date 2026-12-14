import type { ReportControllerCreateBodyReason as ReportReason } from '@/shared/api/models';

export const REPORT_REASON_OPTIONS: { value: ReportReason; label: string }[] = [
  { value: 'COUNTERFEIT', label: 'Counterfeit or replica item' },
  { value: 'PROHIBITED_ITEM', label: 'Prohibited or restricted item' },
  { value: 'MISLEADING_CONTENT', label: 'Misleading photos or condition' },
  { value: 'OFFENSIVE_CONTENT', label: 'Offensive or inappropriate content' },
  { value: 'FRAUD', label: 'Suspected fraud or scam' },
  { value: 'OTHER', label: 'Other policy violation' },
];
