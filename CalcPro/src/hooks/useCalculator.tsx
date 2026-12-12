import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CalcState, INITIAL_STATE, KeyAction, reduce } from '../utils/calculator';
import { tryPreview } from '../utils/math';
import { useHistory } from './useHistory';
import { useSettings } from './useSettings';

type Ctx = {
  state: CalcState;
  preview: number | null;
  press: (action: KeyAction) => void;
};

const CalculatorContext = createContext<Ctx | null>(null);

export function CalculatorProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const { add } = useHistory();
  const [state, setState] = useState<CalcState>(INITIAL_STATE);
  const ref = useRef(state);

  const press = useCallback(
    (action: KeyAction) => {
      const { next, commit } = reduce(ref.current, action, settings.angle);
      ref.current = next;
      setState(next);
      if (commit && settings.saveHistory) add(commit.expression, commit.result);
    },
    [settings.angle, settings.saveHistory, add],
  );

  const preview = useMemo(
    () => (state.evaluated ? null : tryPreview(state.expr, settings.angle)),
    [state.expr, state.evaluated, settings.angle],
  );

  const value = useMemo(() => ({ state, preview, press }), [state, preview, press]);
  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}

export function useCalculator() {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used inside CalculatorProvider');
  return ctx;
}
