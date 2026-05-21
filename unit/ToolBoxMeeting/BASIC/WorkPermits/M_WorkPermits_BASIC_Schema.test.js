import { M_WorkPermits_BASIC_Schema } from '@src/Scripts/ToolBoxMeeting/BASIC/WorkPermits/M_WorkPermits_BASIC_Schema';

jest.mock('@src/Services/Common/Common', () => ({
  __esModule: true,
  default: {
    EncryptAES: (text) => `enc(${text})`,
  },
}));

jest.mock('dayjs', () => {
  const fn = () => ({ format: () => '2026-05-20' });
  return fn;
});

const { mapper } = M_WorkPermits_BASIC_Schema;
const context = {
  userInfo: { userid: 'user01', custCd: 'CUST01' },
  depCd: 'DEP01',
  pmCd: 'PM001',
};

describe('M_WorkPermits_BASIC_Schema', () => {
  describe('search1 mapper', () => {
    it('UserId·CustCd·WorkDate·DepCd를 매핑한다', () => {
      expect(mapper.search1.UserId(context)).toBe('user01');
      expect(mapper.search1.CustCd(context)).toBe('enc(CUST01)');
      expect(mapper.search1.WorkDate(context)).toBe('enc(2026-05-20)');
      expect(mapper.search1.DepCd(context)).toBe('enc(DEP01)');
      expect(mapper.search1.Status(context)).toBe('enc()');
    });
  });

  describe('search2 mapper', () => {
    it('PmCd·WorkDate·UserId를 매핑한다', () => {
      expect(mapper.search2.PmCd(context)).toBe('enc(PM001)');
      expect(mapper.search2.WorkDate(context)).toBe('enc(2026-05-20)');
      expect(mapper.search2.UserId(context)).toBe('user01');
    });

    it('pmCd가 없으면 빈 문자열을 암호화한다', () => {
      expect(mapper.search2.PmCd({})).toBe('enc()');
    });
  });
});
