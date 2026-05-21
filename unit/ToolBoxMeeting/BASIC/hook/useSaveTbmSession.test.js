import { SaveMapper } from '@src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession';

jest.mock('@src/Services/Common/Common', () => ({
  __esModule: true,
  default: {
    EncryptAES: (text) => `enc(${text})`,
  },
}));

jest.mock('@src/Hooks/apis/useSaveMutaion', () => () => ({}));
jest.mock('@src/Hooks/useSave', () => ({ useSave: () => ({}) }));
jest.mock('@src/Reducer/TbmReducer', () => ({
  TbmActions: { setSessionData: jest.fn() },
}));
jest.mock('@src/util', () => ({
  mapRowsBySchema: jest.fn(),
}));
jest.mock('@src/Services/Common/ApiRequest', () => ({
  apiRequest: jest.fn(),
}));
jest.mock('@src/Services/Common/Global', () => ({
  default: { urls: { ToolBoxMeeting: { saveTbmNewU1: '/mock-url' } } },
}));
jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
}));

const mockContext = {
  userInfo: { userid: 'user01', custCd: 'CUST01' },
};

describe('SaveMapper', () => {
  describe('기본값 처리', () => {
    it('isPlaying 값이 없으면 "N"을 암호화해 반환한다', () => {
      expect(SaveMapper.IsPlaying({})).toBe('enc(N)');
    });

    it('sessionStatus 값이 없으면 "READY"를 암호화해 반환한다', () => {
      expect(SaveMapper.SessionStatus({})).toBe('enc(READY)');
    });

    it('curStepOrder 값이 없으면 "0"을 암호화해 반환한다', () => {
      expect(SaveMapper.CurStepOrder({ curStepOrder: '0' })).toBe('enc(0)');
    });

    it('SessionSteps 값이 없으면 빈 배열을 반환한다', () => {
      expect(SaveMapper.SessionSteps({})).toEqual([]);
    });
  });

  describe('행 데이터 매핑', () => {
    it('sessionCd를 암호화해 반환한다', () => {
      expect(SaveMapper.SessionCd({ sessionCd: 'SESSION_123' })).toBe('enc(SESSION_123)');
    });

    it('tbmTitle을 암호화해 반환한다', () => {
      expect(SaveMapper.TbmTitle({ tbmTitle: '안전 TBM 1회' })).toBe('enc(안전 TBM 1회)');
    });

    it('isPlaying 값이 있으면 그대로 암호화한다', () => {
      expect(SaveMapper.IsPlaying({ isPlaying: 'Y' })).toBe('enc(Y)');
    });

    it('SessionSteps 값이 있으면 그대로 반환한다', () => {
      const steps = [{ stepCode: 'TBM_ENTRY' }];
      expect(SaveMapper.SessionSteps({ sessionSteps: steps })).toEqual(steps);
    });
  });

  describe('컨텍스트(userInfo) 매핑', () => {
    it('HostId는 context.userInfo.userid를 반환한다', () => {
      expect(SaveMapper.HostId({}, mockContext)).toBe('user01');
    });

    it('UserId는 context.userInfo.userid를 반환한다', () => {
      expect(SaveMapper.UserId({}, mockContext)).toBe('user01');
    });

    it('CustCd는 context.userInfo.custCd를 암호화해 반환한다', () => {
      expect(SaveMapper.CustCd({}, mockContext)).toBe('enc(CUST01)');
    });

    it('userInfo가 없으면 HostId는 빈 문자열을 반환한다', () => {
      expect(SaveMapper.HostId({}, {})).toBe('');
    });

    it('userInfo가 없으면 UserId는 빈 문자열을 반환한다', () => {
      expect(SaveMapper.UserId({}, {})).toBe('');
    });
  });
});
