import { lazy } from 'react';
import { loadScreen } from '../../../lib/release-sync';
import { Printer } from '../../../shared/ui/icons';
import type { ToolModule } from '../core/types';

export const shopsTool: ToolModule = {
  key: 'shops',
  icon: Printer,
  screen: lazy(loadScreen(() => import('./shops-tool'))),
};
