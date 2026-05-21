import { M_Master_BASIC_Schema } from '@src/Scripts/ToolBoxMeeting/BASIC/Master/M_Master_BASIC_Schema';

jest.mock('@src/Services/Common/Common', () => ({
  __esModule: true,
  default: {
    EncryptAES: (text) => `enc(${text})`,
  },
}));

const { mapper } = M_Master_BASIC_Schema;

describe('M_Master_BASIC_Schema', () => {
  describe('search mapper', () => {
    it('search1 SessionCd를 암호화한다', () => {
      expect(mapper.search1.SessionCd({ sessionCd: 'SESSION_001' })).toBe(
        'enc(SESSION_001)'
      );
    });

    it('search2 SessionCd를 암호화한다', () => {
      expect(mapper.search2.SessionCd({ sessionCd: 'ABC' })).toBe('enc(ABC)');
    });
  });

  describe('save1 mapper', () => {
    const row = {
      sessionCd: 'SESSION_001',
      stepOrder: 3,
      stepCode: 'TBM_ENTRY',
      isRequired: 'Y',
      isSkipAllowed: 'N',
      lastPosition: 1,
    };

    it('행 필드를 암호화해 매핑한다', () => {
      expect(mapper.save1.SessionCd(row)).toBe('enc(SESSION_001)');
      expect(mapper.save1.StepOrder(row)).toBe('enc(3)');
      expect(mapper.save1.StepCode(row)).toBe('enc(TBM_ENTRY)');
      expect(mapper.save1.IsRequired(row)).toBe('enc(Y)');
      expect(mapper.save1.IsSkipAllowed(row)).toBe('enc(N)');
      expect(mapper.save1.LastPosition(row)).toBe('enc(1)');
    });

    it('값이 없으면 기본값으로 암호화한다', () => {
      expect(mapper.save1.IsRequired({})).toBe('enc(Y)');
      expect(mapper.save1.IsSkipAllowed({})).toBe('enc(Y)');
      expect(mapper.save1.LastPosition({})).toBe('enc(0)');
    });
  });

  describe('delete1 mapper', () => {
    it('SessionCd를 암호화한다', () => {
      expect(mapper.delete1.SessionCd({ sessionCd: 'DEL_01' })).toBe('enc(DEL_01)');
    });

    it('sessionCd가 없으면 빈 문자열을 암호화한다', () => {
      expect(mapper.delete1.SessionCd({})).toBe('enc()');
    });
  });
});
