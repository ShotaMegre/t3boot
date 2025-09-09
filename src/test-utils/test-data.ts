/**
 * Test Data Factory
 * 
 * This file contains factory functions and mock data for testing.
 * It provides consistent test data across all test files and makes
 * it easy to create variations for different test scenarios.
 * 
 * @fileoverview Test data factory for consistent test data
 */

import type { CreateUserInput, PublicUser } from '~/types/user';

/**
 * Valid user data for successful test scenarios
 */
export const validUserData: CreateUserInput = {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'SecurePass123',
};

/**
 * Invalid user data variations for validation testing
 */
export const invalidUserData = {
  emptyName: {
    ...validUserData,
    name: '',
  },
  shortName: {
    ...validUserData,
    name: 'J',
  },
  longName: {
    ...validUserData,
    name: 'A'.repeat(101), // Exceeds 100 character limit
  },
  emptyEmail: {
    ...validUserData,
    email: '',
  },
  invalidEmailFormat: {
    ...validUserData,
    email: 'invalid-email',
  },
  emptyPassword: {
    ...validUserData,
    password: '',
  },
  shortPassword: {
    ...validUserData,
    password: '123',
  },
  weakPassword: {
    ...validUserData,
    password: 'password', // No uppercase, numbers
  },
  noUppercasePassword: {
    ...validUserData,
    password: 'password123',
  },
  noLowercasePassword: {
    ...validUserData,
    password: 'PASSWORD123',
  },
  noNumberPassword: {
    ...validUserData,
    password: 'Password',
  },
};

/**
 * Mock API responses
 */
export const mockApiResponses = {
  createUserSuccess: {
    user: {
      id: 'user_123',
      email: validUserData.email,
      name: validUserData.name,
      emailVerified: null,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as PublicUser,
    message: 'User created successfully',
  },
  createUserError: {
    error: 'A user with this email already exists',
    code: 'CONFLICT' as const,
  },
  validationError: {
    error: 'Validation failed',
    code: 'VALIDATION_ERROR' as const,
  },
};

/**
 * Mock tRPC mutation states
 */
export const mockMutationStates = {
  idle: {
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
  },
  loading: {
    isPending: true,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
  },
  success: {
    isPending: false,
    isError: false,
    isSuccess: true,
    error: null,
    data: mockApiResponses.createUserSuccess,
  },
  error: {
    isPending: false,
    isError: true,
    isSuccess: false,
    error: {
      message: 'A user with this email already exists',
      data: { code: 'CONFLICT' },
    },
    data: undefined,
  },
};

/**
 * Factory function to create user data with overrides
 */
export function createUserData(overrides: Partial<CreateUserInput> = {}): CreateUserInput {
  return {
    ...validUserData,
    ...overrides,
  };
}

/**
 * Factory function to create mock API user response
 */
export function createMockUser(overrides: Partial<PublicUser> = {}): PublicUser {
  return {
    id: 'user_123',
    email: 'john@example.com',
    name: 'John Doe',
    emailVerified: null,
    image: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  };
}

/**
 * Test scenarios for comprehensive testing
 */
export const testScenarios = {
  validRegistration: {
    input: validUserData,
    expectedResult: 'success',
    description: 'Valid user registration with all required fields',
  },
  duplicateEmail: {
    input: validUserData,
    expectedResult: 'error',
    description: 'Registration with existing email should fail',
  },
  invalidEmail: {
    input: invalidUserData.invalidEmailFormat,
    expectedResult: 'validation_error',
    description: 'Invalid email format should show validation error',
  },
  weakPassword: {
    input: invalidUserData.weakPassword,
    expectedResult: 'validation_error',
    description: 'Weak password should show validation error',
  },
} as const;
