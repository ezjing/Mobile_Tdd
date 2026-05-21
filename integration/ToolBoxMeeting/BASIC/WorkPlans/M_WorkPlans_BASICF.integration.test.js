import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';
import M_WorkPlans_BASICF from '@src/Scripts/ToolBoxMeeting/BASIC/WorkPlans/M_WorkPlans_BASICF';

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/WorkPlans/M_WorkPlans_BASIC', () => {
  return function MockWorkPlansBasic(props) {
    return (
      <div>
        <span data-testid="preview">{props.renderPreview || ''}</span>
        <button type="button" onClick={props.onDocumentError}>
          문서오류
        </button>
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

jest.mock('@src/Services/Common/Global', () => ({
  __esModule: true,
  default: { file: { useUrl: 'https://files.test/' } },
}));

const mockActiveButton = jest.fn();
const rafQueue = [];

const flushRaf = async () => {
  await act(async () => {
    while (rafQueue.length) {
      const cb = rafQueue.shift();
      cb();
    }
  });
};

beforeAll(() => {
  global.requestAnimationFrame = (cb) => {
    rafQueue.push(cb);
    return rafQueue.length;
  };
});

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
          planPath: '',
        },
        participantData: {
          hostYn: 'N',
          entranceDt: '2026-05-20 09:00:00',
        },
        stepData: [{ stepCode: 'TBM_PLAN', stepOrder: 2, lastPosition: 0 }],
        pageNumber: 1,
        ...overrides.tbm,
      },
      common: { activeStep: 2, ...overrides.common },
      snackbar: { open: false, message: '', type: 'success' },
      BaseInfo: { userInfo: { userid: 'user01' } },
    },
  });

describe('M_WorkPlans_BASICF 통합 테스트', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedOnBack = undefined;
    rafQueue.length = 0;
  });

  it('planPath가 있으면 PDF URL을 preview에 반영한다', async () => {
    const store = createTestStore({
      tbm: {
        sessionData: {
          sessionCd: 'SESSION_001',
          planPath: 'TBM/SESSION_001/plan.pptx',
        },
        stepData: [{ stepCode: 'TBM_PLAN', stepOrder: 2, lastPosition: 2 }],
      },
    });

    render(
      <Provider store={store}>
        <M_WorkPlans_BASICF stepCode="TBM_PLAN" ActiveButton={mockActiveButton} />
      </Provider>
    );

    await flushRaf();

    await waitFor(() => {
      expect(screen.getByTestId('preview').textContent).toBe(
        'https://files.test/files/TBM/SESSION_001/plan.pdf'
      );
      expect(store.getState().tbm.pageNumber).toBe(2);
    });
  });

  it('참가자 뒤로가기 시 warning 스낵바를 표시한다', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <M_WorkPlans_BASICF stepCode="TBM_PLAN" ActiveButton={mockActiveButton} />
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

  it('진행자 뒤로가기 시 stepChange를 전송한다', async () => {
    const store = createTestStore({
      tbm: { participantData: { hostYn: 'Y', entranceDt: '2026-05-20 09:00:00' } },
      common: { activeStep: 3 },
    });

    render(
      <Provider store={store}>
        <M_WorkPlans_BASICF stepCode="TBM_PLAN" ActiveButton={mockActiveButton} />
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
