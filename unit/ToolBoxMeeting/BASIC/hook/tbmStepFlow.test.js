import {
  getRequiredStepCodes,
  shouldOpenMeetingDrawerOnNext,
} from '@src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow';

describe('tbmStepFlow', () => {
  describe('getRequiredStepCodes', () => {
    it('필수 단계만 stepOrder 오름차순으로 반환한다', () => {
      const stepData = [
        { stepCode: 'TBM_SIGN', isRequired: 'Y', stepOrder: 4 },
        { stepCode: 'TBM_PLAN', isRequired: 'N', stepOrder: 2 },
        { stepCode: 'TBM_DOC', isRequired: 'Y', stepOrder: 3 },
        { stepCode: 'TBM_ENTRY', isRequired: 'Y', stepOrder: 1 },
      ];

      expect(getRequiredStepCodes(stepData)).toEqual([
        'TBM_ENTRY',
        'TBM_DOC',
        'TBM_SIGN',
      ]);
    });

    it('stepCode가 없거나 비어있으면 제외한다', () => {
      const stepData = [
        { stepCode: '', isRequired: 'Y', stepOrder: 1 },
        { isRequired: 'Y', stepOrder: 2 },
        { stepCode: 'TBM_MEET', isRequired: 'Y', stepOrder: 3 },
      ];

      expect(getRequiredStepCodes(stepData)).toEqual(['TBM_MEET']);
    });

    it('입력이 없으면 빈 배열을 반환한다', () => {
      expect(getRequiredStepCodes()).toEqual([]);
      expect(getRequiredStepCodes([])).toEqual([]);
    });
  });

  describe('shouldOpenMeetingDrawerOnNext', () => {
    it('현재 다음 필수 단계가 TBM_MEET이면 true를 반환한다', () => {
      const stepData = [
        { stepCode: 'TBM_ENTRY', isRequired: 'Y', stepOrder: 1 },
        { stepCode: 'TBM_MEET', isRequired: 'Y', stepOrder: 2 },
        { stepCode: 'TBM_SIGN', isRequired: 'Y', stepOrder: 3 },
      ];

      expect(shouldOpenMeetingDrawerOnNext(stepData, 'TBM_ENTRY')).toBe(true);
    });

    it('다음 단계가 TBM_MEET이 아니면 false를 반환한다', () => {
      const stepData = [
        { stepCode: 'TBM_ENTRY', isRequired: 'Y', stepOrder: 1 },
        { stepCode: 'TBM_DOC', isRequired: 'Y', stepOrder: 2 },
        { stepCode: 'TBM_MEET', isRequired: 'Y', stepOrder: 3 },
      ];

      expect(shouldOpenMeetingDrawerOnNext(stepData, 'TBM_ENTRY')).toBe(false);
    });

    it('currentStepCode가 없거나 목록에 없으면 false를 반환한다', () => {
      const stepData = [
        { stepCode: 'TBM_ENTRY', isRequired: 'Y', stepOrder: 1 },
        { stepCode: 'TBM_MEET', isRequired: 'Y', stepOrder: 2 },
      ];

      expect(shouldOpenMeetingDrawerOnNext(stepData)).toBe(false);
      expect(shouldOpenMeetingDrawerOnNext(stepData, 'UNKNOWN')).toBe(false);
    });
  });
});
