import type { WorthItem, Settlement } from '../types';

export const endLabels = { sold: '중고 판매', cancelled: '구독 해지', ended: '사용 종료' };

export function settlementError(item: WorthItem, end: Settlement, latest: string, today: string) {
  if (!end || typeof end.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(end.date)
    || !Number.isFinite(Date.parse(end.date)) || new Date(end.date).toISOString().slice(0, 10) !== end.date
    || end.date < item.purchaseDate || end.date > today) return '구매일부터 오늘 사이의 종료일을 선택해 주세요.';
  if (end.date < latest) return `마지막 사용일 또는 결제 시작일(${latest}) 이후로 선택해 주세요.`;
  if (end.reason === 'sold') {
    if (item.category !== 'item') return '물건만 판매로 정산할 수 있어요.';
    if (!Number.isSafeInteger(end.sale) || end.sale <= 0) return '판매 금액을 1원 이상 정수로 입력해 주세요.';
  } else if (end.sale !== 0 || !(end.reason === 'ended' || (end.reason === 'cancelled' && item.category === 'subscription'))) {
    return '종료 사유와 금액을 확인해 주세요.';
  }
  return '';
}
