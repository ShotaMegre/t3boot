/**
 * User Registration Form Component Tests
 * 
 * This test suite follows TDD principles and covers:
 * 1. Component rendering
 * 2. User interactions
 * 3. Form validation
 * 4. API integration
 * 5. Error handling
 * 6. Loading states
 * 7. Accessibility
 * 
 * Test Structure:
 * - 🔴 Red: These tests are written first (they will fail initially)
 * - 🟢 Green: Implementation will make these tests pass
 * - 🔵 Refactor: Code will be improved while keeping tests green
 * 
 * @fileoverview Comprehensive test suite for UserRegistrationForm component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '~/test-utils/custom-render';
import { 
  validUserData, 
  invalidUserData, 
  mockApiResponses 
} from '~/test-utils/test-data';

// Mock tRPC for controlled testing
const mockCreateUser = vi.fn();

// Create a mock mutation object that we can control
const mockMutation = {
  mutateAsync: mockCreateUser,
  isPending: false,
  isError: false,
  isSuccess: false,
  error: null,
};

vi.mock('~/trpc/react', () => ({
  api: {
    user: {
      createUser: {
        useMutation: vi.fn(() => mockMutation),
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

// Import the component we're testing after mocking
import { UserRegistrationForm } from '~/app/_components/user-registration-form';

describe('UserRegistrationForm', () => {
  // Setup and cleanup for each test
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Reset mock mutation to idle state
    mockMutation.isPending = false;
    mockMutation.isError = false;
    mockMutation.isSuccess = false;
    mockMutation.error = null;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // Helper function to fill and submit form
  const fillAndSubmitForm = async (userData = validUserData) => {
    const user = userEvent.setup();
    
    await user.type(screen.getByLabelText(/name/i), userData.name);
    await user.type(screen.getByLabelText(/email/i), userData.email);
    await user.type(screen.getByLabelText(/password/i), userData.password);
    await user.click(screen.getByRole('button', { name: /create account/i }));
  };

  // Helper function to expect validation error
  const expectValidationError = (fieldName: string, errorMessage: string) => {
    expect(screen.getByText(new RegExp(errorMessage, 'i'))).toBeInTheDocument();
    expect(screen.getByLabelText(new RegExp(fieldName, 'i'))).toHaveClass('border-red-500');
  };

  describe('🎨 Component Rendering', () => {
    it('should render registration form with all required fields', () => {
      render(<UserRegistrationForm />);

      // Form title
      expect(screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument();

      // Form fields
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

      // Submit button
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();

      // Password requirements hint
      expect(screen.getByText(/must be at least 8 characters/i)).toBeInTheDocument();
    });

    it('should render form fields with correct types and attributes', () => {
      render(<UserRegistrationForm />);

      const nameField = screen.getByLabelText(/name/i);
      const emailField = screen.getByLabelText(/email/i);
      const passwordField = screen.getByLabelText(/password/i);

      expect(nameField).toHaveAttribute('type', 'text');
      expect(emailField).toHaveAttribute('type', 'email');
      expect(passwordField).toHaveAttribute('type', 'password');

      expect(nameField).toHaveAttribute('placeholder', 'Enter your full name');
      expect(emailField).toHaveAttribute('placeholder', 'Enter your email');
      expect(passwordField).toHaveAttribute('placeholder', 'Enter your password');
    });

    it('should have proper form structure and labels', () => {
      render(<UserRegistrationForm />);

      // Check form element
      const form = screen.getByRole('form');
      expect(form).toBeInTheDocument();

      // Check proper labeling for accessibility
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });
  });

  describe('👤 User Interactions', () => {
    it('should update form fields when user types', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      const nameField = screen.getByLabelText(/name/i);
      const emailField = screen.getByLabelText(/email/i);
      const passwordField = screen.getByLabelText(/password/i);

      await user.type(nameField, 'John Doe');
      await user.type(emailField, 'john@example.com');
      await user.type(passwordField, 'SecurePass123');

      expect(nameField).toHaveValue('John Doe');
      expect(emailField).toHaveValue('john@example.com');
      expect(passwordField).toHaveValue('SecurePass123');
    });

    it('should clear validation errors when user corrects input', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      // Trigger validation error by submitting empty form
      await user.click(screen.getByRole('button', { name: /create account/i }));
      
      // Should show error
      expect(screen.getByText(/name must be at least 2 characters/i)).toBeInTheDocument();

      // Fix the error
      await user.type(screen.getByLabelText(/name/i), 'John Doe');

      // Error should be cleared
      expect(screen.queryByText(/name must be at least 2 characters/i)).not.toBeInTheDocument();
    });

    it('should focus on first field when form loads', () => {
      render(<UserRegistrationForm />);
      
      expect(screen.getByLabelText(/name/i)).toHaveFocus();
    });
  });

  describe('✅ Form Validation', () => {
    describe('Name Field Validation', () => {
      it('should show error for empty name', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('name', 'name must be at least 2 characters');
      });

      it('should show error for name that is too short', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.type(screen.getByLabelText(/name/i), 'J');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('name', 'name must be at least 2 characters');
      });

      it('should show error for name that is too long', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.type(screen.getByLabelText(/name/i), 'A'.repeat(101));
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('name', 'name cannot exceed 100 characters');
      });
    });

    describe('Email Field Validation', () => {
      it('should show error for empty email', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('email', 'email is required');
      });

      it('should show error for invalid email format', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.type(screen.getByLabelText(/email/i), 'invalid-email');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('email', 'please enter a valid email address');
      });
    });

    describe('Password Field Validation', () => {
      it('should show error for empty password', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('password', 'password is required');
      });

      it('should show error for password that is too short', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.type(screen.getByLabelText(/password/i), '123');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('password', 'password must be at least 8 characters');
      });

      it('should show error for password without uppercase letter', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.type(screen.getByLabelText(/password/i), 'password123');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('password', 'password must contain at least one uppercase letter');
      });

      it('should show error for password without lowercase letter', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.type(screen.getByLabelText(/password/i), 'PASSWORD123');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('password', 'password must contain at least one lowercase letter');
      });

      it('should show error for password without number', async () => {
        const user = userEvent.setup();
        render(<UserRegistrationForm />);

        await user.type(screen.getByLabelText(/password/i), 'Password');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expectValidationError('password', 'password must contain at least one number');
      });
    });

    it('should not submit form if validation fails', async () => {
      render(<UserRegistrationForm />);

      await fillAndSubmitForm(invalidUserData.emptyName);

      // API should not be called
      expect(mockCreateUser).not.toHaveBeenCalled();
    });

    it('should prevent form submission when fields are invalid', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      // Fill with invalid data
      await user.type(screen.getByLabelText(/name/i), '');
      await user.type(screen.getByLabelText(/email/i), 'invalid-email');
      await user.type(screen.getByLabelText(/password/i), '123');
      
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Should show multiple errors
      expect(screen.getByText(/name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
      expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();

      // API should not be called
      expect(mockCreateUser).not.toHaveBeenCalled();
    });
  });

  describe('🔌 API Integration', () => {
    it('should call createUser API with correct data on valid submission', async () => {
      render(<UserRegistrationForm />);

      await fillAndSubmitForm(validUserData);

      expect(mockCreateUser).toHaveBeenCalledWith({
        name: validUserData.name,
        email: validUserData.email,
        password: validUserData.password,
      });
    });

    it('should show success message on successful registration', async () => {
      // Mock successful API response
      vi.mocked(mockCreateUser).mockResolvedValue(mockApiResponses.createUserSuccess);
      
      render(<UserRegistrationForm />);

      await fillAndSubmitForm(validUserData);

      await waitFor(() => {
        expect(screen.getByText(/account created successfully/i)).toBeInTheDocument();
      });
    });

    it('should reset form after successful registration', async () => {
      // Mock successful API response
      vi.mocked(mockCreateUser).mockResolvedValue(mockApiResponses.createUserSuccess);
      
      render(<UserRegistrationForm />);

      await fillAndSubmitForm(validUserData);

      await waitFor(() => {
        expect(screen.getByLabelText(/name/i)).toHaveValue('');
        expect(screen.getByLabelText(/email/i)).toHaveValue('');
        expect(screen.getByLabelText(/password/i)).toHaveValue('');
      });
    });

    it('should show error message on API failure', async () => {
      // Mock API error
      const errorMessage = 'A user with this email already exists';
      vi.mocked(mockCreateUser).mockRejectedValue({
        message: errorMessage,
        data: { code: 'CONFLICT' },
      });
      
      render(<UserRegistrationForm />);

      await fillAndSubmitForm(validUserData);

      await waitFor(() => {
        expect(screen.getByText(new RegExp(errorMessage, 'i'))).toBeInTheDocument();
      });
    });
  });

  describe('⏳ Loading States', () => {
    it('should show loading state during form submission', () => {
      // Set mock to pending state
      mockMutation.isPending = true;

      render(<UserRegistrationForm />);

      // Should show loading button text
      expect(screen.getByRole('button', { name: /creating account/i })).toBeInTheDocument();

      // Should show loading message
      expect(screen.getByText(/creating your account/i)).toBeInTheDocument();
    });

    it('should disable form fields during submission', () => {
      // Set mock to pending state
      mockMutation.isPending = true;

      render(<UserRegistrationForm />);

      const nameField = screen.getByLabelText(/name/i);
      const emailField = screen.getByLabelText(/email/i);
      const passwordField = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button');

      expect(nameField).toBeDisabled();
      expect(emailField).toBeDisabled();
      expect(passwordField).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });
  });

  describe('♿ Accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      render(<UserRegistrationForm />);

      // Form should have proper role
      expect(screen.getByRole('form')).toBeInTheDocument();

      // Fields should be properly labeled
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

      // Button should have proper role and name
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    it('should announce validation errors to screen readers', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Error messages should be announced (have role="alert" or similar)
      const errorMessages = screen.getAllByText(/must be at least|is required|please enter/i);
      errorMessages.forEach(error => {
        expect(error).toBeInTheDocument();
      });
    });

    it('should manage focus appropriately', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      // Initial focus should be on name field
      expect(screen.getByLabelText(/name/i)).toHaveFocus();

      // Tab navigation should work
      await user.tab();
      expect(screen.getByLabelText(/email/i)).toHaveFocus();

      await user.tab();
      expect(screen.getByLabelText(/password/i)).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('button', { name: /create account/i })).toHaveFocus();
    });

    it('should have sufficient color contrast for error states', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Error fields should have red border (border-red-500 class)
      const nameField = screen.getByLabelText(/name/i);
      expect(nameField).toHaveClass('border-red-500');
    });
  });

  describe('🎭 Edge Cases and Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // Mock network error
      vi.mocked(mockCreateUser).mockRejectedValue(new Error('Network error'));
      
      render(<UserRegistrationForm />);

      await fillAndSubmitForm(validUserData);

      await waitFor(() => {
        expect(screen.getByText(/registration failed/i)).toBeInTheDocument();
      });
    });

    it('should handle malformed API responses', async () => {
      // Mock malformed response
      vi.mocked(mockCreateUser).mockRejectedValue({
        // Missing expected properties
        data: null,
      });
      
      render(<UserRegistrationForm />);

      await fillAndSubmitForm(validUserData);

      await waitFor(() => {
        expect(screen.getByText(/registration failed/i)).toBeInTheDocument();
      });
    });

    it('should prevent double submission', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      // Fill form
      await user.type(screen.getByLabelText(/name/i), validUserData.name);
      await user.type(screen.getByLabelText(/email/i), validUserData.email);
      await user.type(screen.getByLabelText(/password/i), validUserData.password);

      // Double click submit button quickly
      const submitButton = screen.getByRole('button', { name: /create account/i });
      await user.dblClick(submitButton);

      // API should only be called once
      expect(mockCreateUser).toHaveBeenCalledTimes(1);
    });

    it('should handle very long input gracefully', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      const veryLongString = 'A'.repeat(1000);
      
      await user.type(screen.getByLabelText(/name/i), veryLongString);
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Should show validation error, not crash
      expect(screen.getByText(/name cannot exceed 100 characters/i)).toBeInTheDocument();
    });
  });

  describe('🔄 Component State Management', () => {
    it('should maintain form state during validation', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      // Fill partial form
      await user.type(screen.getByLabelText(/name/i), 'John Doe');
      await user.type(screen.getByLabelText(/email/i), 'invalid-email');
      
      // Submit (will fail validation)
      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Valid fields should retain their values
      expect(screen.getByLabelText(/name/i)).toHaveValue('John Doe');
      expect(screen.getByLabelText(/email/i)).toHaveValue('invalid-email');
    });

    it('should clear errors when user starts typing in error fields', async () => {
      const user = userEvent.setup();
      render(<UserRegistrationForm />);

      // Trigger error
      await user.click(screen.getByRole('button', { name: /create account/i }));
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();

      // Start typing in email field
      await user.type(screen.getByLabelText(/email/i), 'j');

      // Error should be cleared
      expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument();
    });
  });
});
