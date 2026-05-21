import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';
import M_WorkPermits_BASICF from '@src/Scripts/ToolBoxMeeting/BASIC/WorkPermits/M_WorkPermits_BASICF';

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/WorkPermits/M_WorkPermits_BASIC', () => () => (
  <div data-testid="work-permits-basic" />
));

let capturedOnBack;
jest.mock('@src/Hooks/back/useBackStack', () => ({
  useBackStack: (opts) => {
    if (opts?.enabled) capturedOnBack = opts.onBack;
  },
}));

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/hook/usePdfStepTransition', () => ({
  usePdfStepTransition: () => ({
    isTransitioning: false,
    startTransition: (send) => send(),
  }),
}));

const mockSaveTbmSession = jest.fn();
jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession', () => ({
  useTbmSessionSave: () => ({
    SaveTbmSession: mockSaveTbmSession,
    SaveTbmSessionAsync: jest.fn(),
  }),
}));

const mockSearch1Async = jest.fn().mockResolvedValue([]);
jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/WorkPermits/M_WorkPermits_BASIC_Query', () => ({
  useSearch1: () => ({ runAsync: mockSearch1Async }),
  useSearch2: () => ({ runAsync: jest.fn().mockResolvedValue([]) }),
}));

jest.mock('pdf-lib', () => ({
  PDFDocument: { create: jest.fn(), load: jest.fn() },
}));

const mockActiveButton = jest.fn();

const createTestStore = (overrides = {}) =>
  configureStore({
    reducer: {
      tbm: TbmReducer,
      snackbar: SnackbarReducer,
      common: CommonReducer,
      BaseInfo: BaseInfoReducer,
    },
    preloadedState: {
      tbm: {
        sessionData: { sessionCd: 'SESSION_001', depCd: 'DEP01' },
        participantData: {
          hostYn: 'N',
          entranceDt: '2026-05-20 09:00:00',
        },
        stepData: [{ stepCode: 'TBM_PERMIT', stepOrder: 2, lastPosition: 0 }],
        pageNumber: 1,
        ...overrides.tbm,
      },
      common: { activeStep: 2, ...overrides.common },
      snackbar: { open: false, message: '', type: 'success' },
    },
  });

describe('M_WorkPermits_BASICF 통합 테스트', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnBack = undefined;
  });

  it('마운트 시 pageNumber를 초기화하고 Search1을 호출한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_WorkPermits_BASICF stepCode="TBM_PERMIT" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await waitFor(() => {
      expect(mockSearch1Async).toHaveBeenCalledWith([{ depCd: 'DEP01' }]);
      expect(store.getState().tbm.pageNumber).toBe(1);
    });
  });

  it('참가자 뒤로가기 시 warning 스낵바를 표시한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_WorkPermits_BASICF stepCode="TBM_PERMIT" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await waitFor(() => expect(capturedOnBack).toBeDefined());
    capturedOnBack();

    await waitFor(() => {
      const snackbar = store.getState().snackbar;
      expect(snackbar.type).toBe('warning');
      expect(snackbar.message).toBe('TBM 진행중 뒤로가기가 불가능합니다.');
    });
  });

  it('진행자 뒤로가기 시 stepChange를 전송하고 activeStep을 감소한다', async () => {
    const store = createTestStore({
      tbm: { participantData: { hostYn: 'Y', entranceDt: '2026-05-20 09:00:00' } },
      common: { activeStep: 3 },
    });

    render(
      <Provider store={store}>
        <M_WorkPermits_BASICF stepCode="TBM_PERMIT" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await waitFor(() => expect(capturedOnBack).toBeDefined());
    capturedOnBack();

    await waitFor(() => {
      expect(mockActiveButton).toHaveBeenCalledWith({
        type: 'stepChange',
        step: 2,
      });
      expect(store.getState().common.activeStep).toBe(2);
    });
  });
});
