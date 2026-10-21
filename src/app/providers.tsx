'use client';

import React from 'react';
import { AuthProvider, KhatmineProvider, SvgDefs } from '../shared';
import { IntroLoader } from '../shared/components/ui/IntroLoader';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AuthProvider>
      <KhatmineProvider>
        <SvgDefs />
        <IntroLoader />
        {children}
      </KhatmineProvider>
    </AuthProvider>
  );
};
