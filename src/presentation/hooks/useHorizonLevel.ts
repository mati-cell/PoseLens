import { useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import {
  DEFAULT_HORIZON_STATE,
  type HorizonLevelState,
  HorizonLevelPolicy,
  type HorizonSensorPort,
} from '@domain/index';

export function useHorizonLevel(
  horizonSensor?: HorizonSensorPort,
  onHapticCue?: (kind: 'light' | 'success') => void,
): HorizonLevelState {
  const [sensorAvailable, setSensorAvailable] = useState(false);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [horizonState, setHorizonState] = useState<HorizonLevelState>(DEFAULT_HORIZON_STATE);

  const horizonStateRef = useRef<HorizonLevelState>(DEFAULT_HORIZON_STATE);
  const hapticCueRef = useRef(onHapticCue);
  hapticCueRef.current = onHapticCue;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      setAppActive(nextState === 'active');
    });
    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!horizonSensor) {
      setSensorAvailable(false);
      return;
    }

    let mounted = true;
    void horizonSensor
      .isAvailable()
      .then((available) => {
        if (mounted) {
          setSensorAvailable(available);
        }
      })
      .catch(() => {
        if (mounted) {
          setSensorAvailable(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [horizonSensor]);

  useEffect(() => {
    if (!horizonSensor || !sensorAvailable || !appActive) {
      horizonStateRef.current = DEFAULT_HORIZON_STATE;
      setHorizonState(DEFAULT_HORIZON_STATE);
      return;
    }

    const subscription = horizonSensor.subscribe((sample) => {
      const prev = horizonStateRef.current;
      const next = HorizonLevelPolicy.evaluate(sample, prev);

      if (HorizonLevelPolicy.didCrossIntoLevel(prev, next)) {
        hapticCueRef.current?.('light');
      }

      if (
        prev.isVisible !== next.isVisible ||
        prev.isLevel !== next.isLevel ||
        Math.abs(prev.angleDeg - next.angleDeg) >= 0.1
      ) {
        horizonStateRef.current = next;
        setHorizonState(next);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [appActive, horizonSensor, sensorAvailable]);

  return horizonState;
}
