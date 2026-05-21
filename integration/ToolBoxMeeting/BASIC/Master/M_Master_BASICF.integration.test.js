import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import BottomSheetReducer from '@src/Reducer/BottomSheetReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';
import NavBarInfoReducer from '@src/Reducer/NavBarInfoReducer';

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/Master/M_Master_BASIC', () => () => (
  <div data-testid="master-basic" />
));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

jest.mock('@src/Hooks/back/useBackStack', () => ({ useBackStack: () => null }));

jest.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => false },
}));
jest.mock('@capacitor/app', () => ({
  App: { addListener: jest.fn(() => ({ remove: jest.fn() })) },
}));

jest.mock('@src/Services/Common/Common', () => ({
  __esModule: true,
  default: {
    DecryptoAES: (v) => v,
    EncryptAES: (v) => v,
  },
}));

jest.mock('@src/Hooks/useSave', () => ({
  __esModule: true,
  useSave: (options) => ({
    run: jest.fn(async () => {
      await options?.onSuccess?.({
        saveDetailData: [{ data: [] }],
      });
    }),
  }),
}));

jest.mock('@src/Hooks/useDelete', () => ({
  __esModule: true,
  useDelete: () => ({
    run: jest.fn(),
  }),
}));

const mockSearch1Async = jest.fn().mockResolvedValue([]);
const mockSearch2Async = jest.fn().mockResolvedValue([]);
const mockSearch3Async = jest.fn().mockResolvedValue([]);
let search1OnSuccess;

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/Master/M_Master_BASIC_Query', () => ({
  useSearch1: (opts) => {
    search1OnSuccess = opts.onSuccess;
    return { runAsync: mockSearch1Async };
  },
  useSearch2: (opts) => ({
    runAsync: mockSearch2Async.mockImplementation(async () => {
      opts?.onSuccess?.([]);
      return [];
    }),
  }),
  useSearch3: (opts) => ({
    runAsync: mockSearch3Async.mockImplementation(async () => {
      opts?.onSuccess?.([]);
      return [];
    }),
  }),
  useSave1: () => ({ runAsync: jest.fn().mockResolvedValue({}) }),
  useDelete1: () => ({ runAsync: jest.fn().mockResolvedValue({}) }),
}));

let lastWsInstance;
class MockWebSocket {
  static OPEN = 1;
  static CONNECTING = 0;
  static CLOSING = 2;
  static CLOSED = 3;

  constructor() {
    lastWsInstance = this;
    this.readyState = MockWebSocket.OPEN;
    this.close = jest.fn();
    this.send = jest.fn();
    setTimeout(() => this.onopen?.(), 0);
  }
}
global.WebSocket = MockWebSocket;

const M_Master_BASICF =
  require('@src/Scripts/ToolBoxMeeting/BASIC/Master/M_Master_BASICF').default;

const createTestStore = (overrides = {}) =>
  configureStore({
    reducer: {
      tbm: TbmReducer,
      snackbar: SnackbarReducer,
      bottomSheet: BottomSheetReducer,
      common: CommonReducer,
      BaseInfo: BaseInfoReducer,
      NavBarInfo: NavBarInfoReducer,
    },
    preloadedState: {
      tbm: {
        sessionData: {
          sessionCd: 'SESSION_001',
          curStepOrder: 1,
          curStepCode: 'TBM_ENTRY',
          curPosition: 0,
          sessionStatus: 'READY',
        },
        participantData: {
          sessionCd: 'SESSION_001',
          hostYn: 'Y',
          entranceDt: '2026-05-20 09:00:00',
        },
        stepData: [
          { stepCode: 'TBM_ENTRY', stepOrder: 1, lastPosition: 0 },
          { stepCode: 'TBM_SIGN', stepOrder: 5, lastPosition: 0 },
        ],
        qrModal: false,
        meetFlag: false,
        ...overrides.tbm,
      },
      BaseInfo: {
        userInfo: { userid: 'user01', userNm: '홍길동', authCd: 'MANAGER' },
        ...overrides.BaseInfo,
      },
      common: { activeStep: 0, ...overrides.common },
      bottomSheet: { bottom: false, type: '' },
      snackbar: { open: false, message: '', type: 'success' },
    },
  });

describe('M_Master_BASICF 통합 테스트', () => {
  beforeEach(() => {
    mockSearch1Async.mockClear();
    mockSearch2Async.mockClear();
    mockSearch3Async.mockClear();
    mockNavigate.mockClear();
    sessionStorage.clear();
    localStorage.clear();
    search1OnSuccess = undefined;
    lastWsInstance = null;
  });

  it('마운트 시 Search1/2/3를 호출하고 진행자 1단계면 QR 모달을 연다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_Master_BASICF />
      </Provider>
    );

    await waitFor(() => {
      expect(mockSearch1Async).toHaveBeenCalled();
      expect(mockSearch2Async).toHaveBeenCalled();
      expect(mockSearch3Async).toHaveBeenCalled();
      expect(store.getState().tbm.qrModal).toBe(true);
    });
  });

  it('Search1 응답이 OPEN이면 진행 중 단계로 activeStep을 이동한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_Master_BASICF />
      </Provider>
    );

    await waitFor(() => expect(search1OnSuccess).toBeDefined());

    search1OnSuccess([
      {
        sessionCd: 'SESSION_001',
        sessionStatus: 'OPEN',
        curStepOrder: 3,
        curStepCode: 'TBM_DOC',
        curPosition: 1,
      },
    ]);

    await waitFor(() => {
      expect(store.getState().common.activeStep).toBe(2);
      expect(store.getState().tbm.sessionData.sessionStatus).toBe('OPEN');
    });
  });

  it('Search1 응답이 없으면 WS 연결 후 종료 이벤트를 전송한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_Master_BASICF />
      </Provider>
    );

    await waitFor(() => expect(lastWsInstance).not.toBeNull());
    lastWsInstance.readyState = 1;
    lastWsInstance.send.mockClear();

    search1OnSuccess(null);

    await waitFor(() => {
      expect(lastWsInstance.send).toHaveBeenCalledWith(
        JSON.stringify({ type: 'end', content: true })
      );
    });
  });

  it('Search1 CLOSE 응답이면 warning 스낵바 후 홈으로 이동한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_Master_BASICF />
      </Provider>
    );

    await waitFor(() => expect(search1OnSuccess).toBeDefined());
    search1OnSuccess([
      { sessionCd: 'SESSION_001', sessionStatus: 'CLOSE', curStepOrder: 5 },
    ]);

    await waitFor(() => {
      const snackbar = store.getState().snackbar;
      expect(snackbar.type).toBe('warning');
      expect(snackbar.message).toBe('완료된 TBM입니다. 홈으로 이동합니다.');
      expect(mockNavigate).toHaveBeenCalledWith('/Home');
    });
  });

  it('stepData가 3개이고 진행자면 meetFlag를 설정한다', async () => {
    const store = createTestStore({
      tbm: {
        stepData: [
          { stepCode: 'A', stepOrder: 1 },
          { stepCode: 'B', stepOrder: 2 },
          { stepCode: 'C', stepOrder: 3 },
        ],
        participantData: {
          sessionCd: 'SESSION_001',
          hostYn: 'Y',
          entranceDt: '2026-05-20 09:00:00',
        },
      },
    });

    render(
      <Provider store={store}>
        <M_Master_BASICF />
      </Provider>
    );

    await waitFor(() => expect(store.getState().tbm.meetFlag).toBe(true));
  });
});
