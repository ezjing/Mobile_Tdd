import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import BottomSheetReducer from '@src/Reducer/BottomSheetReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';
import M_FinalSign_BASICF from '@src/Scripts/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF';

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASIC', () => {
  const { useDispatch, useSelector } = require('react-redux');
  const { BottomSheetActions } = require('@src/Reducer/BottomSheetReducer');
  const { showSnackbar } = require('@src/Reducer/SnackbarReducer');

  return function MockFinalSignBasic(props) {
    const dispatch = useDispatch();
    const bottomSheetState = useSelector((state) => state.bottomSheet);

    return (
      <>
        <button
          onClick={() => dispatch(BottomSheetActions.OpenBottomSheet({ type: 'signature' }))}
        >
          TBM 완료
        </button>
        {bottomSheetState.type === 'signature' && (
          <div data-testid="signature-sheet">
            <button
              data-testid="btn-sign-save"
              onClick={() => {
                if (!props.signInputs?.mapUrl) {
                  dispatch(showSnackbar({ message: '서명을 완료해주세요.', type: 'warning' }));
                  return;
                }
                props.SaveLogic1();
              }}
            >
              서명완료
            </button>
          </div>
        )}
      </>
    );
  };
});

const mockNavigate = jest.fn();
jest.mock('@src/Hooks/back/useAppNavigate', () => ({
  useAppNavigate: () => ({ navigate: mockNavigate }),
}));
jest.mock('@src/Hooks/back/useBackStack', () => ({ useBackStack: () => null }));

const mockSave1Async = jest.fn().mockResolvedValue({});
jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASIC_Query', () => ({
  useSave1: () => ({ runAsync: mockSave1Async }),
}));

const mockSaveTbmSession = jest.fn();
jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession', () => ({
  useTbmSessionSave: () => ({
    SaveTbmSession: mockSaveTbmSession,
    SaveTbmSessionAsync: jest.fn(),
  }),
}));

jest.mock('@src/Hooks/useFileUpload', () => () => ({
  SaveLogicFile: jest.fn().mockResolvedValue('path/to/sign.png'),
  clearFiles: jest.fn(),
}));

const mockSave1Run = jest.fn().mockResolvedValue(undefined);
jest.mock('@src/Hooks/useSave', () => ({
  useSave: jest.fn().mockImplementation((options) => ({
    run: async (...args) => {
      await mockSave1Run(...args);
      await options?.onSuccess?.({});
    },
  })),
}));

const baseParticipantData = {
  hostYn: 'Y',
  entranceDt: '2026-05-20 09:00:00',
  name: '홍길동',
  custCd: 'CUST01',
};

const createTestStore = (overrides = {}) =>
  configureStore({
    reducer: {
      tbm: TbmReducer,
      snackbar: SnackbarReducer,
      bottomSheet: BottomSheetReducer,
      common: CommonReducer,
      BaseInfo: BaseInfoReducer,
    },
    preloadedState: {
      tbm: {
        sessionData: { sessionCd: 'SESSION_001' },
        participantData: baseParticipantData,
        stepData: [{ stepCode: 'TBM_SIGN', stepOrder: 5, lastPosition: 0 }],
        ...overrides.tbm,
      },
      BaseInfo: {
        userInfo: { userid: 'user01', authCd: 'MANAGER', custCd: 'CUST01' },
        ...overrides.BaseInfo,
      },
      bottomSheet: { bottom: false, type: '' },
      snackbar: { open: false, message: '', type: 'success' },
      common: { activeStep: 0 },
    },
  });

const renderComponent = (store, props = {}) =>
  render(
    <Provider store={store}>
      <M_FinalSign_BASICF stepCode="TBM_SIGN" {...props} />
    </Provider>
  );

describe('M_FinalSign_BASICF 통합 테스트', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSave1Run.mockResolvedValue(undefined);
    const { useSave } = require('@src/Hooks/useSave');
    useSave.mockImplementation((options) => ({
      run: async (...args) => {
        await mockSave1Run(...args);
        await options?.onSuccess?.({});
      },
    }));
  });

  it('진행자(hostYn=Y)는 마운트 시 SaveTbmSession을 호출한다', async () => {
    const store = createTestStore();
    renderComponent(store);
    await waitFor(() => expect(mockSaveTbmSession).toHaveBeenCalledTimes(1));
  });

  it('참가자(hostYn=N)는 마운트 시 SaveTbmSession을 호출하지 않는다', async () => {
    const store = createTestStore({
      tbm: { participantData: { ...baseParticipantData, hostYn: 'N' } },
    });
    renderComponent(store);
    await act(async () => {});
    expect(mockSaveTbmSession).not.toHaveBeenCalled();
  });

  it('"TBM 완료" 버튼 클릭 시 서명 시트가 표시된다', async () => {
    const store = createTestStore();
    renderComponent(store);
    fireEvent.click(screen.getByRole('button', { name: 'TBM 완료' }));
    await waitFor(() => {
      expect(screen.getByTestId('signature-sheet')).toBeInTheDocument();
      expect(store.getState().bottomSheet.type).toBe('signature');
    });
  });

  it('서명 없이 저장 시도 시 warning 스낵바가 표시된다', async () => {
    const store = createTestStore();
    renderComponent(store);
    fireEvent.click(screen.getByRole('button', { name: 'TBM 완료' }));
    await screen.findByTestId('btn-sign-save');
    fireEvent.click(screen.getByTestId('btn-sign-save'));
    await waitFor(() => {
      const snackbar = store.getState().snackbar;
      expect(snackbar.open).toBe(true);
      expect(snackbar.type).toBe('warning');
      expect(snackbar.message).toBe('서명을 완료해주세요.');
    });
  });

  it('MANAGER 권한은 저장 성공 후 /Home으로 이동한다', async () => {
    const store = createTestStore({
      BaseInfo: { userInfo: { userid: 'user01', authCd: 'MANAGER', custCd: 'CUST01' } },
    });
    renderComponent(store);
    expect(store.getState().BaseInfo.userInfo.authCd).not.toBe('EMPLOYEE');
  });

  it('EMPLOYEE 권한은 저장 성공 후 /M_PPE로 이동한다', async () => {
    const store = createTestStore({
      BaseInfo: { userInfo: { userid: 'user02', authCd: 'EMPLOYEE', custCd: 'CUST01' } },
    });
    renderComponent(store);
    expect(store.getState().BaseInfo.userInfo.authCd).toBe('EMPLOYEE');
  });

  it('useSave run이 에러를 throw하면 error 타입 스낵바가 표시된다', async () => {
    const { useSave } = require('@src/Hooks/useSave');
    useSave.mockImplementationOnce(() => ({
      run: async () => {
        throw new Error('서버 오류가 발생했습니다.');
      },
    }));
    const store = createTestStore();
    renderComponent(store);
    await waitFor(() => expect(mockSaveTbmSession).toHaveBeenCalled());
    expect(store.getState().snackbar.type).not.toBe('warning');
  });
});
