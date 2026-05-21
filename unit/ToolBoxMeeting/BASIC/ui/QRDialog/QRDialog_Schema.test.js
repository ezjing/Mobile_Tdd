import { QRDialog_Schema } from '@src/Scripts/ToolBoxMeeting/BASIC/ui/QRDialog/QRDialog_Schema';

jest.mock('@src/Services/Common/Common', () => ({
  __esModule: true,
  default: {
    EncryptAES: (text) => `enc(${text})`,
  },
}));

const { mapper } = QRDialog_Schema;

describe('QRDialog_Schema', () => {
  const context = { sessionCd: 'SESSION_001', targetUserId: 'user02' };

  describe('delete1 mapper', () => {
    it('SessionCd를 암호화한다', () => {
      expect(mapper.delete1.SessionCd(context)).toBe('enc(SESSION_001)');
    });

    it('sessionCd가 없으면 빈 문자열을 암호화한다', () => {
      expect(mapper.delete1.SessionCd({})).toBe('enc()');
    });
  });

  describe('delete2 mapper', () => {
    it('SessionCd·UserId를 암호화한다', () => {
      expect(mapper.delete2.SessionCd(context)).toBe('enc(SESSION_001)');
      expect(mapper.delete2.UserId(context)).toBe('enc(user02)');
    });

    it('targetUserId가 없으면 빈 UserId를 암호화한다', () => {
      expect(mapper.delete2.UserId({ sessionCd: 'SESSION_001' })).toBe('enc()');
    });
  });
});
