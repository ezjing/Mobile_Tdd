import { configureStore } from '@reduxjs/toolkit';
import TbmReducer from '@src/Reducer/TbmReducer';
import SnackbarReducer from '@src/Reducer/SnackbarReducer';
import BottomSheetReducer from '@src/Reducer/BottomSheetReducer';
import CommonReducer from '@src/Reducer/CommonReducer';
import BaseInfoReducer from '@src/Reducer/BaseInfoReducer';

export function CreateTestStore(reducers, preloadedState = {}) {
  return configureStore({
    reducer: reducers,
    preloadedState,
  });
}

export function CreateTbmTestStore(overrides = {}) {
  return CreateTestStore(
    {
      tbm: TbmReducer,
      snackbar: SnackbarReducer,
      bottomSheet: BottomSheetReducer,
      common: CommonReducer,
      BaseInfo: BaseInfoReducer,
    },
    {
      tbm: {
        sessionData: { sessionCd: 'SESSION_001' },
        participantData: {
          hostYn: 'Y',
          entranceDt: '2026-05-20 09:00:00',
          name: '홍길동',
          custCd: 'CUST01',
        },
        stepData: [{ stepCode: 'TBM_SIGN', stepOrder: 5, lastPosition: 0 }],
        ...overrides.tbm,
      },
      BaseInfo: {
        userInfo: { userid: 'user01', authCd: 'MANAGER', custCd: 'CUST01' },
        ...overrides.BaseInfo,
      },
      bottomSheet: { bottom: false, type: '', ...overrides.bottomSheet },
      snackbar: { open: false, message: '', type: 'success', ...overrides.snackbar },
      common: { activeStep: 0, ...overrides.common },
    }
  );
}
