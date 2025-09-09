/**
 * Custom Render Utilities
 * 
 * This file provides custom render functions that wrap components
 * with necessary providers for testing. This ensures tests run
 * in an environment similar to the actual application.
 * 
 * @fileoverview Custom render utilities for testing components
 */

import React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Create a custom render function that includes providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  // Add any custom options here
  queryClient?: QueryClient;
}

/**
 * Custom render function with providers
 * 
 * @param ui - The component to render
 * @param options - Render options including custom providers
 * @returns Render result with testing utilities
 */
export function renderWithProviders(
  ui: React.ReactElement,
  {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
        mutations: {
          retry: false,
        },
      },
    }),
    ...renderOptions
  }: CustomRenderOptions = {}
) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

/**
 * Re-export everything from testing-library/react
 */
export * from '@testing-library/react';

/**
 * Override the default render with our custom render
 */
export { renderWithProviders as render };
