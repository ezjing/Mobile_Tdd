import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';
import M_ExtraMeetings_BASICF from '@src/Scripts/ToolBoxMeeting/BASIC/ExtraMeetings/M_ExtraMeetings_BASICF';

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/ExtraMeetings/M_ExtraMeetings_BASIC', () => () => (
  <div data-testid="extra-meetings-basic" />
));

jest.mock('wavesurfer.js', () => ({
  __esModule: true,
  default: { create: jest.fn() },
}));

jest.mock('wavesurfer.js/dist/plugins/record.js', () => ({
  __esModule: true,
  default: { create: jest.fn() },
}));

jest.mock('capacitor-voice-recorder', () => ({
  VoiceRecorder: { removeAllListeners: jest.fn() },
}));

jest.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true },
}));

let capturedOnBack;
jest.mock('@src/Hooks/back/useBackStack', () => ({
  useBackStack: (opts) => {
    if (opts?.enabled) capturedOnBack = opts.onBack;
  },
}));

const mockSaveTbmSession = jest.fn();
jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession', () => ({
  useTbmSessionSave: (options) => ({
    SaveTbmSession: mockSaveTbmSession,
    SaveTbmSessionAsync: jest.fn(),
    _fileSave: options?.fileSave,
  }),
}));

const mockTbmUpload = {
  SaveLogicFile: jest.fn().mockResolvedValue('TBM/SESSION_001/Audio/rec.mp3'),
  clearFiles: jest.fn(),
  FileChange: jest.fn(),
  previewList: [],
};
jest.mock('@src/Hooks/useFileUpload', () => () => mockTbmUpload);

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
        sessionData: {
          sessionCd: 'SESSION_001',
          startDt: '2026-05-20 09:00:00',
        },
        stepData: [{ stepCode: 'TBM_MEET', stepOrder: 4, lastPosition: 0 }],
        ...overrides.tbm,
      },
      common: { activeStep: 4, ...overrides.common },
      snackbar: { open: false, message: '', type: 'success' },
      BaseInfo: { userInfo: { userid: 'user01' } },
    },
  });

describe('M_ExtraMeetings_BASICF 통합 테스트', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnBack = undefined;
  });

  it('마운트 시 현재 스텝 정보로 SaveTbmSession을 호출한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_ExtraMeetings_BASICF stepCode="TBM_MEET" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await waitFor(() => expect(mockSaveTbmSession).toHaveBeenCalledTimes(1));
    expect(mockSaveTbmSession.mock.calls[0][0][0]).toMatchObject({
      sessionCd: 'SESSION_001',
      curStepCode: 'TBM_MEET',
      curStepOrder: 4,
    });
  });

  it('뒤로가기 시 activeStep을 감소하고 종료 이벤트를 전송한다', async () => {
    const store = createTestStore({ common: { activeStep: 4 } });
    render(
      <Provider store={store}>
        <M_ExtraMeetings_BASICF stepCode="TBM_MEET" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await waitFor(() => expect(capturedOnBack).toBeDefined());
    capturedOnBack();

    await waitFor(() => {
      expect(store.getState().common.activeStep).toBe(3);
      expect(mockActiveButton).toHaveBeenCalledWith({
        type: 'end',
        content: true,
        waiting: 'N',
      });
      expect(mockTbmUpload.clearFiles).toHaveBeenCalled();
    });
  });
});
