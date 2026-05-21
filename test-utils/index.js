import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { CreateTestStore, CreateTbmTestStore } from './createTestStore';

export { CreateTestStore, CreateTbmTestStore };

export function RenderWithProviders(ui, options = {}) {
  const store =
    options.store ??
    (options.reducers
      ? CreateTestStore(options.reducers, options.preloadedState ?? {})
      : CreateTbmTestStore(options.preloadedState ?? {}));

  const Wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;

  return {
    store,
    ...render(ui, { wrapper: Wrapper }),
  };
}
