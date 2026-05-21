import { M_FinalSign_BASIC_Schema } from '@src/Scripts/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASIC_Schema';

jest.mock('@src/Services/Common/Common', () => ({
  __esModule: true,
  default: {
    EncryptAES: (text) => `enc(${text})`,
  },
}));

const { mapper } = M_FinalSign_BASIC_Schema;

describe('M_FinalSign_BASIC_Schema', () => {
  const context = { userInfo: { userid: 'user01' } };

  describe('save1 mapper', () => {
    const row = {
      sessionCd: 'SESSION_001',
      completeYn: 'Y',
      signImagePath: '/sign.png',
      signDate: '2026-05-20 10:00:00',
      isSkipped: 'N',
      hostYn: 'Y',
      entranceDt: '2026-05-20 09:00:00',
      exitDt: '2026-05-20 11:00:00',
      stayTime: 120,
    };

    it('UserId는 context.userInfo.userid를 반환한다', () => {
      expect(mapper.save1.UserId(row, context)).toBe('user01');
    });

    it('userInfo가 없으면 UserId는 빈 문자열이다', () => {
      expect(mapper.save1.UserId(row, {})).toBe('');
    });

    it('행 필드를 암호화해 매핑한다', () => {
      expect(mapper.save1.SessionCd(row)).toBe('enc(SESSION_001)');
      expect(mapper.save1.CompleteYn(row)).toBe('enc(Y)');
      expect(mapper.save1.SignImagePath(row)).toBe('enc(/sign.png)');
      expect(mapper.save1.HostYn(row)).toBe('enc(Y)');
      expect(mapper.save1.StayTime(row)).toBe('enc(120)');
    });

    it('값이 없으면 기본값으로 암호화한다', () => {
      expect(mapper.save1.CompleteYn({})).toBe('enc(N)');
      expect(mapper.save1.IsSkipped({})).toBe('enc(N)');
      expect(mapper.save1.HostYn({})).toBe('enc(N)');
    });

    it('StayTime이 0이면 enc(0)을 반환한다', () => {
      expect(mapper.save1.StayTime({ stayTime: 0 })).toBe('enc(0)');
    });

    it('EntranceDt가 없으면 dayjs 포맷 기본값을 암호화한다', () => {
      const result = mapper.save1.EntranceDt({});
      expect(result).toMatch(/^enc\(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\)$/);
    });
  });
});
