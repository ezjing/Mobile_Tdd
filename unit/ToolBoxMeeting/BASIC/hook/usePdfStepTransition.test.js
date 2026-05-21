import { renderHook, act, waitFor } from '@testing-library/react';
import { usePdfStepTransition } from '@src/Scripts/ToolBoxMeeting/BASIC/hook/usePdfStepTransition';

jest.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'web' },
}));

describe('usePdfStepTransition', () => {
  const rafQueue = [];

  beforeEach(() => {
    jest.useFakeTimers();
    rafQueue.length = 0;
    global.requestAnimationFrame = (cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    };
    global.cancelAnimationFrame = jest.fn();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const flushRaf = () => {
    while (rafQueue.length) {
      const cb = rafQueue.shift();
      cb();
    }
  };

  it('startTransition 시 cleanup 후 send를 호출하고 isTransitioning을 해제한다', async () => {
    const cleanup = jest.fn();
    const send = jest.fn();
    const isMountedRef = { current: true };

    const { result } = renderHook(() =>
      usePdfStepTransition({ cleanup, isMountedRef })
    );

    act(() => {
      result.current.startTransition(send);
    });
    expect(result.current.isTransitioning).toBe(true);

    await act(async () => {
      flushRaf();
      flushRaf();
      jest.advanceTimersByTime(1000);
    });

    await waitFor(() => {
      expect(cleanup).toHaveBeenCalled();
      expect(send).toHaveBeenCalledTimes(1);
      expect(result.current.isTransitioning).toBe(false);
    });
  });

  it('이미 전환 중이면 startTransition을 중복 실행하지 않는다', async () => {
    const cleanup = jest.fn();
    const send = jest.fn();
    const isMountedRef = { current: true };

    const { result } = renderHook(() =>
      usePdfStepTransition({ cleanup, isMountedRef })
    );

    act(() => {
      result.current.startTransition(send);
      result.current.startTransition(jest.fn());
    });

    await act(async () => {
      flushRaf();
      flushRaf();
      jest.advanceTimersByTime(1000);
    });

    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
  });

  it('언마운트된 경우 send를 호출하지 않는다', async () => {
    const cleanup = jest.fn();
    const send = jest.fn();
    const isMountedRef = { current: false };

    const { result } = renderHook(() =>
      usePdfStepTransition({ cleanup, isMountedRef })
    );

    act(() => {
      result.current.startTransition(send);
    });

    await act(async () => {
      flushRaf();
      flushRaf();
      jest.advanceTimersByTime(3000);
    });

    expect(cleanup).toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });
});
