import { useContext } from 'react';

import { ColorModeContext } from '../contexts';

export function useColorMode() {
  return useContext(ColorModeContext);
}
