import type { ReactNode } from 'react';
import { StatePanel } from '@/components/ui';
import type { DemoState } from '@/types';
import type { StateActions } from '@/components/ui';

export function ModuleState({ state, actions, children }: { state: DemoState; actions?: StateActions; children: ReactNode }) {
  return state === 'ready' ? <>{children}</> : <StatePanel state={state} actions={actions} />;
}
