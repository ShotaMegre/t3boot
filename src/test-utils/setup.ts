/**
 * Test Setup Configuration
 * 
 * This file configures the testing environment for our TDD workflow.
 * It sets up global testing utilities, mocks, and configurations.
 * 
 * @fileoverview Global test setup for HPN Hyperautomation Portal
 */

import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock tRPC (will be overridden in specific tests)
vi.mock('~/trpc/react', () => ({
  api: {
    user: {
      createUser: {
        useMutation: vi.fn(() => ({
          mutateAsync: vi.fn(),
          isPending: false,
          isError: false,
          isSuccess: false,
          error: null,
        })),
      },
      checkEmailExists: {
        useQuery: vi.fn(() => ({
          data: { exists: false },
          isLoading: false,
          isError: false,
        })),
      },
    },
  },
}));

// Global test utilities
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Note: Console message suppression is handled by individual test cases
// to avoid build-time issues with expect not being available
