import { renderHook, act } from '@testing-library/react';
import {
  GetPlayedFractionFromPlayer,
  useHostVideoWebSocketSync,
} from '@src/Scripts/ToolBoxMeeting/BASIC/hook/useTbmEduVideoSync';

describe('GetPlayedFractionFromPlayer', () => {
  it('videoRef가 없으면 null을 반환한다', () => {
    expect(GetPlayedFractionFromPlayer(null)).toBeNull();
    expect(GetPlayedFractionFromPlayer({})).toBeNull();
  });

  it('duration이 0 이하면 null을 반환한다', () => {
    const videoRef = {
      current: {
        getDuration: () => 0,
        getCurrentTime: () => 10,
      },
    };
    expect(GetPlayedFractionFromPlayer(videoRef)).toBeNull();
  });

  it('재생 비율(0~1)을 반환한다', () => {
    const videoRef = {
      current: {
        getDuration: () => 100,
        getCurrentTime: () => 25,
      },
    };
    expect(GetPlayedFractionFromPlayer(videoRef)).toBe(0.25);
  });

  it('플레이어 조회 중 예외가 나면 null을 반환한다', () => {
    const videoRef = {
      current: {
        getDuration: () => {
          throw new Error('player error');
        },
        getCurrentTime: () => 0,
      },
    };
    expect(GetPlayedFractionFromPlayer(videoRef)).toBeNull();
  });
});

describe('useHostVideoWebSocketSync', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('진행자가 아니면 웹소켓 동기화를 송신하지 않는다', () => {
    const ActiveButton = jest.fn();
    const { result } = renderHook(() =>
      useHostVideoWebSocketSync({
        isHost: false,
        videoRef: { current: null },
        played: 0.5,
        videoPlaying: true,
        ActiveButton,
      })
    );

    act(() => {
      result.current.ScheduleEmitHostVideoSync();
      jest.advanceTimersByTime(300);
    });

    expect(ActiveButton).not.toHaveBeenCalled();
  });

  it('진행자는 디바운스(250ms) 후 videoPlaying 타입으로 ActiveButton을 호출한다', () => {
    const ActiveButton = jest.fn();
    const videoRef = {
      current: {
        getDuration: () => 200,
        getCurrentTime: () => 50,
      },
    };

    const { result } = renderHook(() =>
      useHostVideoWebSocketSync({
        isHost: true,
        videoRef,
        played: 0.1,
        videoPlaying: true,
        ActiveButton,
      })
    );

    act(() => {
      result.current.ScheduleEmitHostVideoSync();
      jest.advanceTimersByTime(249);
    });
    expect(ActiveButton).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(1);
    });

    expect(ActiveButton).toHaveBeenCalledTimes(1);
    expect(ActiveButton).toHaveBeenCalledWith({
      type: 'videoPlaying',
      videoPlaying: true,
      played: 0.25,
    });
  });

  it('플레이어 조회 실패 시 played prop을 fallback으로 사용한다', () => {
    const ActiveButton = jest.fn();

    const { result } = renderHook(() =>
      useHostVideoWebSocketSync({
        isHost: true,
        videoRef: { current: null },
        played: 0.75,
        videoPlaying: false,
        ActiveButton,
      })
    );

    act(() => {
      result.current.ScheduleEmitHostVideoSync();
      jest.advanceTimersByTime(250);
    });

    expect(ActiveButton).toHaveBeenCalledWith({
      type: 'videoPlaying',
      videoPlaying: false,
      played: 0.75,
    });
  });
});
