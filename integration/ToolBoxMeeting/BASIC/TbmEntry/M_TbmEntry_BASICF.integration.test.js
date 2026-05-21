import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';
import M_TbmEntry_BASICF from '@src/Scripts/ToolBoxMeeting/BASIC/TbmEntry/M_TbmEntry_BASICF';

jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/TbmEntry/M_TbmEntry_BASIC', () => {
  return function MockTbmEntryBasic(props) {
    const update = (field, value) =>
      props.setInputs((prev) => ({ ...prev, [field]: value }));

    return (
      <>
        <label htmlFor="tbm-title">제목</label>
        <input
          id="tbm-title"
          aria-label="제목"
          value={props.inputs.tbmTitle}
          onChange={(e) => update('tbmTitle', e.target.value)}
        />
        <label htmlFor="tbm-address">장소</label>
        <input
          id="tbm-address"
          aria-label="장소"
          value={props.inputs.tbmAddress}
          onChange={(e) => update('tbmAddress', e.target.value)}
        />
        <label htmlFor="tbm-content">내용</label>
        <input
          id="tbm-content"
          aria-label="내용"
          value={props.inputs.tbmContent}
          onChange={(e) => update('tbmContent', e.target.value)}
        />
        <button type="button" onClick={() => props.SaveLogic1()}>
          저장
        </button>
      </>
    );
  };
});

jest.mock('@src/Hooks/back/useBackStack', () => ({ useBackStack: () => null }));

const mockSaveTbmSession = jest.fn();
jest.mock('@src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession', () => ({
  useTbmSessionSave: () => ({
    SaveTbmSession: mockSaveTbmSession,
    SaveTbmSessionAsync: jest.fn(),
  }),
}));

const mockClearFiles = jest.fn();
const mockTbmUpload = {
  SaveLogicFile: jest.fn().mockResolvedValue('TBM/SESSION_001/Photo/photo.jpg'),
  clearFiles: mockClearFiles,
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
          startDt: '2026-05-20 08:00:00',
        },
        stepData: [
          { stepCode: 'TBM_ENTRY', stepOrder: 1, lastPosition: 0 },
        ],
        meetFlag: false,
        ...overrides.tbm,
      },
      BaseInfo: {
        userInfo: { userid: 'user01', custCd: 'CUST01' },
        ...overrides.BaseInfo,
      },
      common: { activeStep: 2, ...overrides.common },
      snackbar: { open: false, message: '', type: 'success' },
    },
  });

const renderComponent = (store) =>
  render(
    <Provider store={store}>
      <M_TbmEntry_BASICF stepCode="TBM_ENTRY" ActiveButton={mockActiveButton} />
    </Provider>
  );

describe('M_TbmEntry_BASICF 통합 테스트', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('마운트 시 현재 스텝 정보로 SaveTbmSession을 호출한다', async () => {
    const store = createTestStore();
    renderComponent(store);

    await waitFor(() => expect(mockSaveTbmSession).toHaveBeenCalledTimes(1));
    expect(mockSaveTbmSession.mock.calls[0][0][0]).toMatchObject({
      sessionCd: 'SESSION_001',
      curStepCode: 'TBM_ENTRY',
      curStepOrder: 1,
    });
  });

  it('필수 항목 없이 저장 시 warning 스낵바를 표시한다', async () => {
    const store = createTestStore();
    renderComponent(store);

    await waitFor(() => expect(mockSaveTbmSession).toHaveBeenCalled());
    mockSaveTbmSession.mockClear();

    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() => {
      const snackbar = store.getState().snackbar;
      expect(snackbar.open).toBe(true);
      expect(snackbar.type).toBe('warning');
      expect(snackbar.message).toBe('제목, 장소, 내용을 입력해주세요.');
    });
    expect(mockSaveTbmSession).not.toHaveBeenCalled();
  });

  it('필수 항목 입력 후 저장 시 세션 CLOSE 저장과 단계 진행을 수행한다', async () => {
    const store = createTestStore();
    renderComponent(store);

    await waitFor(() => expect(mockSaveTbmSession).toHaveBeenCalled());
    mockSaveTbmSession.mockClear();

    fireEvent.change(screen.getByLabelText('제목'), {
      target: { value: '오전 TBM' },
    });
    fireEvent.change(screen.getByLabelText('장소'), {
      target: { value: '1공장' },
    });
    fireEvent.change(screen.getByLabelText('내용'), {
      target: { value: '안전 교육 진행' },
    });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() => expect(mockSaveTbmSession).toHaveBeenCalledTimes(1));

    const savedRow = mockSaveTbmSession.mock.calls[0][0][0];
    expect(savedRow.sessionStatus).toBe('CLOSE');
    expect(savedRow.tbmTitle).toBe('오전 TBM');
    expect(savedRow.tbmAddress).toBe('1공장');
    expect(savedRow.tbmContent).toBe('안전 교육 진행');
    expect(savedRow.endDt).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);

    expect(store.getState().common.activeStep).toBe(3);
    expect(mockActiveButton).toHaveBeenCalledWith({
      type: 'stepChange',
      step: 3,
    });
    expect(mockClearFiles).toHaveBeenCalled();
  });
});
