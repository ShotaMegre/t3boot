# Test-Driven Development (TDD) Strategy

## Overview

This document outlines our comprehensive TDD strategy for HPN's Hyperautomation Portal. We follow the classic Red-Green-Refactor cycle with modern testing tools and best practices tailored for T3 Stack applications.

**Primary Testing Stack**: Vitest + React Testing Library + TypeScript for fast, reliable, and maintainable tests.

## TDD Philosophy

### The Red-Green-Refactor Cycle

1. **🔴 Red**: Write a failing test first
2. **🟢 Green**: Write minimal code to make the test pass
3. **🔵 Refactor**: Improve code quality while keeping tests green

### Benefits for Junior Developers

- **Confidence**: Tests provide safety net for code changes
- **Design**: Tests force you to think about component API first
- **Documentation**: Tests serve as living documentation
- **Debugging**: Failing tests pinpoint exact issues
- **Regression Prevention**: Prevents breaking existing functionality

## Testing Stack

### Core Testing Tools

```json
{
  "testing-framework": "@testing-library/react",
  "test-runner": "vitest",
  "assertion-library": "vitest/expect",
  "mocking": "vi (vitest)",
  "user-interactions": "@testing-library/user-event",
  "component-testing": "@testing-library/jest-dom"
}
```

### Testing Pyramid

```
    /\     E2E Tests (Few)
   /  \    - Playwright for critical user flows
  /____\   - Full application integration
 /      \  
/________\  Unit Tests (Many)
           - Component behavior
           - Utility functions
           - Business logic
```

## Testing Categories

### 1. Unit Tests
- **Scope**: Individual components, hooks, utilities
- **Speed**: Fast (< 100ms per test)
- **Isolation**: Mocked dependencies
- **Examples**: Form validation, button clicks, data transformations

### 2. Integration Tests
- **Scope**: Component + API interactions
- **Speed**: Medium (< 1s per test)
- **Isolation**: Real API calls with test data
- **Examples**: Form submission, data fetching, error handling

### 3. End-to-End Tests
- **Scope**: Complete user workflows
- **Speed**: Slow (1-10s per test)
- **Isolation**: Full application stack
- **Examples**: User registration flow, authentication journey

## File Structure

```
src/
├── __tests__/
│   ├── components/
│   │   └── user-registration-form.test.tsx
│   ├── hooks/
│   │   └── use-form-validation.test.ts
│   ├── utils/
│   │   └── validation.test.ts
│   └── setup.ts
├── components/
│   └── user-registration-form.tsx
└── test-utils/
    ├── mock-providers.tsx
    ├── test-data.ts
    └── custom-render.tsx
```

## TDD Workflow for React Components

### Phase 1: 🔴 Red - Write Failing Tests

#### Test Categories for Components

1. **Rendering Tests**
   ```typescript
   it('should render registration form with all fields', () => {
     render(<UserRegistrationForm />);
     expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
     expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
     expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
   });
   ```

2. **User Interaction Tests**
   ```typescript
   it('should update form fields when user types', async () => {
     const user = userEvent.setup();
     render(<UserRegistrationForm />);
     
     await user.type(screen.getByLabelText(/name/i), 'John Doe');
     expect(screen.getByLabelText(/name/i)).toHaveValue('John Doe');
   });
   ```

3. **Validation Tests**
   ```typescript
   it('should show error for invalid email format', async () => {
     const user = userEvent.setup();
     render(<UserRegistrationForm />);
     
     await user.type(screen.getByLabelText(/email/i), 'invalid-email');
     await user.click(screen.getByRole('button', { name: /submit/i }));
     
     expect(screen.getByText(/valid email/i)).toBeInTheDocument();
   });
   ```

4. **API Integration Tests**
   ```typescript
   it('should call createUser API when form is submitted', async () => {
     const mockCreateUser = vi.fn();
     // Mock tRPC mutation
     vi.mocked(api.user.createUser.useMutation).mockReturnValue({
       mutateAsync: mockCreateUser,
       isPending: false,
       isError: false,
       isSuccess: false,
     });
     
     const user = userEvent.setup();
     render(<UserRegistrationForm />);
     
     // Fill form and submit
     await user.type(screen.getByLabelText(/name/i), 'John Doe');
     await user.type(screen.getByLabelText(/email/i), 'john@example.com');
     await user.type(screen.getByLabelText(/password/i), 'Password123');
     await user.click(screen.getByRole('button', { name: /submit/i }));
     
     expect(mockCreateUser).toHaveBeenCalledWith({
       name: 'John Doe',
       email: 'john@example.com',
       password: 'Password123'
     });
   });
   ```

### Phase 2: 🟢 Green - Make Tests Pass

#### Implementation Strategy

1. **Start with Minimal Implementation**
   ```typescript
   export function UserRegistrationForm() {
     return (
       <form>
         <input aria-label="Name" />
         <input aria-label="Email" type="email" />
         <input aria-label="Password" type="password" />
         <button type="submit">Submit</button>
       </form>
     );
   }
   ```

2. **Add Functionality Incrementally**
   - Form state management
   - Input handlers
   - Validation logic
   - API integration
   - Error handling
   - Loading states

### Phase 3: 🔵 Refactor - Improve Code Quality

#### Refactoring Checklist

- [ ] Extract custom hooks for complex logic
- [ ] Separate validation logic into utilities
- [ ] Optimize re-renders with proper memoization
- [ ] Improve accessibility
- [ ] Enhance error messages
- [ ] Add loading states
- [ ] Implement proper TypeScript types

## Testing Best Practices

### 1. Test Naming Convention

```typescript
describe('UserRegistrationForm', () => {
  describe('Rendering', () => {
    it('should render all form fields', () => {});
    it('should render submit button', () => {});
  });
  
  describe('User Interactions', () => {
    it('should update name field when user types', () => {});
    it('should clear errors when user corrects input', () => {});
  });
  
  describe('Validation', () => {
    it('should show error for empty required fields', () => {});
    it('should show error for invalid email format', () => {});
    it('should show error for weak password', () => {});
  });
  
  describe('Form Submission', () => {
    it('should call API with correct data on valid submission', () => {});
    it('should show success message on successful registration', () => {});
    it('should show error message on API failure', () => {});
  });
});
```

### 2. Test Data Management

```typescript
// test-utils/test-data.ts
export const validUserData = {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'SecurePass123'
};

export const invalidUserData = {
  emptyName: { ...validUserData, name: '' },
  invalidEmail: { ...validUserData, email: 'invalid-email' },
  weakPassword: { ...validUserData, password: '123' }
};
```

### 3. Custom Test Utilities

```typescript
// test-utils/custom-render.tsx
import { render } from '@testing-library/react';
import { TRPCReactProvider } from '~/trpc/react';

export function renderWithProviders(ui: React.ReactElement) {
  return render(
    <TRPCReactProvider>
      {ui}
    </TRPCReactProvider>
  );
}
```

### 4. Mock Strategy

#### tRPC Mocking
```typescript
// Mock tRPC mutations
vi.mock('~/trpc/react', () => ({
  api: {
    user: {
      createUser: {
        useMutation: vi.fn()
      }
    }
  }
}));
```

#### Component Mocking
```typescript
// Mock complex child components
vi.mock('~/components/ui/form', () => ({
  Form: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  FormField: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));
```

## Testing Checklist

### Before Writing Tests
- [ ] Understand component requirements
- [ ] Identify user interactions
- [ ] List validation rules
- [ ] Define success/error scenarios

### Writing Tests
- [ ] Test renders without crashing
- [ ] Test all user interactions
- [ ] Test form validation
- [ ] Test API integration
- [ ] Test error handling
- [ ] Test loading states
- [ ] Test accessibility

### After Implementation
- [ ] All tests pass
- [ ] Code coverage > 80%
- [ ] No console errors/warnings
- [ ] Performance is acceptable
- [ ] Accessibility requirements met

## Common Testing Patterns

### 1. Form Testing Pattern
```typescript
const fillAndSubmitForm = async (userData: UserData) => {
  const user = userEvent.setup();
  
  await user.type(screen.getByLabelText(/name/i), userData.name);
  await user.type(screen.getByLabelText(/email/i), userData.email);
  await user.type(screen.getByLabelText(/password/i), userData.password);
  await user.click(screen.getByRole('button', { name: /submit/i }));
};
```

### 2. Error Testing Pattern
```typescript
const expectValidationError = (fieldName: string, errorMessage: string) => {
  expect(screen.getByText(new RegExp(errorMessage, 'i'))).toBeInTheDocument();
  expect(screen.getByLabelText(new RegExp(fieldName, 'i'))).toHaveClass('error');
};
```

### 3. Async Testing Pattern
```typescript
it('should handle async operations', async () => {
  // Arrange
  const mockMutation = vi.fn().mockResolvedValue({ success: true });
  
  // Act
  await fillAndSubmitForm(validUserData);
  
  // Assert
  await waitFor(() => {
    expect(mockMutation).toHaveBeenCalled();
  });
});
```

## Performance Testing

### Component Performance
```typescript
it('should not cause unnecessary re-renders', () => {
  const renderSpy = vi.fn();
  const TestComponent = () => {
    renderSpy();
    return <UserRegistrationForm />;
  };
  
  const { rerender } = render(<TestComponent />);
  rerender(<TestComponent />);
  
  expect(renderSpy).toHaveBeenCalledTimes(2);
});
```

## Accessibility Testing

### A11y Test Examples
```typescript
it('should be accessible to screen readers', () => {
  render(<UserRegistrationForm />);
  
  // Form labels
  expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  
  // Error announcements
  expect(screen.getByRole('alert')).toBeInTheDocument();
  
  // Focus management
  expect(document.activeElement).toBe(screen.getByLabelText(/name/i));
});
```

## Continuous Integration

### Test Scripts
```json
{
  "scripts": {
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "test:ui": "vitest --ui"
  }
}
```

### CI Pipeline
1. **Install Dependencies**: `yarn install`
2. **Run Linting**: `yarn lint`
3. **Run Type Checking**: `yarn typecheck`
4. **Run Tests**: `yarn test`
5. **Check Coverage**: Minimum 80% coverage
6. **Build Application**: `yarn build`

## Troubleshooting Common Issues

### 1. Async State Updates
```typescript
// ❌ Wrong: Not waiting for state updates
it('should update state', () => {
  fireEvent.click(button);
  expect(screen.getByText('Updated')).toBeInTheDocument(); // May fail
});

// ✅ Correct: Wait for state updates
it('should update state', async () => {
  fireEvent.click(button);
  await waitFor(() => {
    expect(screen.getByText('Updated')).toBeInTheDocument();
  });
});
```

### 2. Mock Cleanup
```typescript
// Clean up mocks between tests
afterEach(() => {
  vi.clearAllMocks();
});
```

### 3. Timer Mocking
```typescript
// Mock timers for debounced inputs
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});
```

## Success Metrics

### Code Quality Metrics
- **Test Coverage**: > 80%
- **Test Speed**: < 100ms per unit test
- **Test Reliability**: < 1% flaky tests
- **Maintainability**: Clear, readable test code

### Development Metrics
- **Bug Reduction**: 50% fewer production bugs
- **Development Speed**: Faster feature development
- **Confidence**: Higher confidence in deployments
- **Documentation**: Tests as living documentation

## Conclusion

Following this TDD strategy ensures:
- **Higher Code Quality**: Well-tested, reliable code
- **Better Design**: API-first thinking
- **Faster Development**: Catch issues early
- **Team Confidence**: Safe refactoring and feature additions
- **Documentation**: Tests serve as usage examples

Remember: **Test first, code second, refactor third!** 🔴🟢🔵
