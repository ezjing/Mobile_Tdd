import {
  IsSelfParticipant,
  SortParticipantsSelfFirst,
  GetSelectableUserIds,
  BuildValidSelectableIdSet,
} from '@src/Scripts/ToolBoxMeeting/BASIC/ui/QRDialog/QRDialog';

describe('QRDialog helpers', () => {
  const participants = [
    { userId: 'host01', name: '진행자' },
    { userId: 'user02', name: '참가자A' },
    { userId: 'user03', name: '참가자B' },
  ];

  describe('IsSelfParticipant', () => {
    it('userId가 같으면 true를 반환한다', () => {
      expect(IsSelfParticipant({ userId: 'host01' }, 'host01')).toBe(true);
    });

    it('userId가 다르거나 없으면 false를 반환한다', () => {
      expect(IsSelfParticipant({ userId: 'user02' }, 'host01')).toBe(false);
      expect(IsSelfParticipant({}, 'host01')).toBe(false);
      expect(IsSelfParticipant({ userId: 'host01' }, null)).toBe(false);
    });
  });

  describe('SortParticipantsSelfFirst', () => {
    it('본인(관리자) 행을 맨 위로 정렬한다', () => {
      const sorted = SortParticipantsSelfFirst(participants, 'host01');
      expect(sorted[0].userId).toBe('host01');
      expect(sorted.map((p) => p.userId)).toEqual([
        'host01',
        'user02',
        'user03',
      ]);
    });

    it('입력이 없으면 빈 배열을 반환한다', () => {
      expect(SortParticipantsSelfFirst(null, 'host01')).toEqual([]);
    });
  });

  describe('GetSelectableUserIds', () => {
    it('본인을 제외한 userId 목록을 반환한다', () => {
      const sorted = SortParticipantsSelfFirst(participants, 'host01');
      expect(GetSelectableUserIds(sorted, 'host01')).toEqual([
        'user02',
        'user03',
      ]);
    });
  });

  describe('BuildValidSelectableIdSet', () => {
    it('본인을 제외한 선택 가능 id Set을 반환한다', () => {
      const set = BuildValidSelectableIdSet(participants, 'host01');
      expect(set.has('user02')).toBe(true);
      expect(set.has('user03')).toBe(true);
      expect(set.has('host01')).toBe(false);
    });
  });
});
