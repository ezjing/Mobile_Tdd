import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';
import M_EduVideos_BASICF from '@src/Scripts/ToolBoxMeeting/BASIC/EduVideos/M_EduVideos_BASICF';

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/EduVideos/M_EduVideos_BASIC', () => {
  return function MockEduVideosBasic(props) {
    return (
      <div>
        <span data-testid="video-url">{props.inputs.video || ''}</span>
      </div>
    );
  };
});

let capturedOnBack;
jest.mock('@src/Hooks/back/useBackStack', () => ({
  useBackStack: (opts) => {
    if (opts?.enabled) capturedOnBack = opts.onBack;
  },
}));

const mockSaveTbmSession = jest.fn();
jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession', () => ({
  useTbmSessionSave: () => ({
    SaveTbmSession: mockSaveTbmSession,
    SaveTbmSessionAsync: jest.fn(),
  }),
}));

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/hook/usePdfStepTransition', () => ({
  usePdfStepTransition: () => ({
    isTransitioning: false,
    startTransition: (send) => send(),
  }),
}));

jest.mock('@src/Services/Common/Common', () => ({
  __esModule: true,
  default: { EncodeUrl: (v) => v },
}));
jest.mock('@src/Services/Common/Global', () => ({
  __esModule: true,
  default: { file: { useUrl: 'https://files.test/' } },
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
        sessionData: {
          sessionCd: 'SESSION_001',
          sessionStatus: 'READY',
          videoPath: '',
          isPlaying: 'N',
        },
        participantData: {
          hostYn: 'N',
          entranceDt: '2026-05-20 09:00:00',
        },
        stepData: [
          { stepCode: 'TBM_VIDEO', stepOrder: 2, lastPosition: 0 },
          { stepCode: 'TBM_MEET', stepOrder: 3, lastPosition: 0 },
        ],
        videoPlaying: false,
        videoPlayedFraction: 0,
        ...overrides.tbm,
      },
      common: { activeStep: 2, ...overrides.common },
      snackbar: { open: false, message: '', type: 'success' },
    },
  });

describe('M_EduVideos_BASICF 통합 테스트', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnBack = undefined;
  });

  it('참가자 뒤로가기 시 warning 스낵바를 표시한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_EduVideos_BASICF stepCode="TBM_VIDEO" ActiveButton={mockActiveButton} />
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

  it('videoPath가 있으면 스트리밍 URL을 inputs.video에 반영한다', async () => {
    const store = createTestStore({
      tbm: {
        sessionData: {
          sessionCd: 'SESSION_001',
          sessionStatus: 'OPEN',
          videoPath: 'TBM/SESSION_001/video.mp4',
        },
        participantData: { hostYn: 'Y' },
      },
    });

    const { getByTestId } = render(
      <Provider store={store}>
        <M_EduVideos_BASICF stepCode="TBM_VIDEO" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await waitFor(() => {
      expect(getByTestId('video-url').textContent).toBe(
        'https://files.test/files/TBM/SESSION_001/video.mp4'
      );
    });
  });

  it('진행자이고 sessionStatus가 OPEN이면 videoPlaying을 true로 설정한다', async () => {
    const store = createTestStore({
      tbm: {
        sessionData: {
          sessionCd: 'SESSION_001',
          sessionStatus: 'OPEN',
          videoPath: 'TBM/v.mp4',
        },
        participantData: { hostYn: 'Y' },
        videoPlaying: false,
      },
    });

    render(
      <Provider store={store}>
        <M_EduVideos_BASICF stepCode="TBM_VIDEO" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await waitFor(() => {
      expect(store.getState().tbm.videoPlaying).toBe(true);
    });
  });
});
