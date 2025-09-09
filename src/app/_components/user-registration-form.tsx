/**
 * User Registration Form Component (TDD Implementation)
 * 
 * This component is implemented following TDD principles:
 * 🔴 Red: Tests were written first (and failed)
 * 🟢 Green: This implementation makes tests pass
 * 🔵 Refactor: Will be improved in next phase
 * 
 * Features implemented:
 * - Form state management with TypeScript
 * - Real-time validation with Zod schemas
 * - tRPC integration for user creation
 * - Loading states and error handling
 * - Accessibility features
 * - Focus management
 * 
 * @fileoverview TDD-driven user registration form component
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { ZodError } from "zod";
import { api } from "~/trpc/react";
import { CreateUserSchema, type CreateUserInput } from "~/types/user";

/**
 * User Registration Form Component
 * 
 * Implements comprehensive user registration with validation,
 * error handling, and accessibility features.
 */
export function UserRegistrationForm() {
  // Form state with proper typing
  const [formData, setFormData] = useState<CreateUserInput>({
    email: "",
    password: "",
    name: "",
  });

  // Form validation errors
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Ref for focus management
  const nameFieldRef = useRef<HTMLInputElement>(null);

  // Focus on name field when component mounts
  useEffect(() => {
    nameFieldRef.current?.focus();
  }, []);

  // tRPC mutation for user creation
  const createUser = api.user.createUser.useMutation({
    onSuccess: (data) => {
      console.log("User created successfully:", data.user);
      
      // Reset form
      setFormData({ email: "", password: "", name: "" });
      setValidationErrors({});
      
      // Focus back on name field for next user
      setTimeout(() => nameFieldRef.current?.focus(), 100);
    },
    onError: (error) => {
      console.error("User creation failed:", error);
    },
  });

  /**
   * Validates form data using Zod schema
   * Returns true if valid, false if validation errors exist
   */
  const validateForm = (): boolean => {
    try {
      CreateUserSchema.parse(formData);
      setValidationErrors({});
      return true;
    } catch (error) {
      if (error instanceof ZodError) {
        const errors: Record<string, string> = {};
        
        error.errors.forEach((err) => {
          const fieldName = err.path[0];
          if (fieldName && typeof fieldName === 'string') {
            errors[fieldName] = err.message;
          }
        });
        
        setValidationErrors(errors);
      } else {
        console.error("Validation error:", error);
      }
      
      return false;
    }
  };

  /**
   * Handles form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent double submission
    if (createUser.isPending) {
      return;
    }

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    // Submit the form
    try {
      await createUser.mutateAsync(formData);
    } catch (error) {
      // Error handling is done in the onError callback
      console.error("Submission error:", error);
    }
  };

  /**
   * Handles input changes with proper typing
   */
  const handleInputChange = (field: keyof CreateUserInput) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear validation error for this field when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  /**
   * Gets field error state for styling
   */
  const getFieldErrorClass = (fieldName: string) => {
    return validationErrors[fieldName] 
      ? "border-red-400 focus:ring-red-400" 
      : "border-gray-600 focus:ring-indigo-500";
  };

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6 text-center text-white">Create Account</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4" role="form">
        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-1">
            Full Name
          </label>
          <input
            ref={nameFieldRef}
            id="name"
            type="text"
            value={formData.name}
            onChange={handleInputChange("name")}
            className={`w-full px-3 py-2 border rounded-md bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 ${getFieldErrorClass("name")}`}
            placeholder="Enter your full name"
            disabled={createUser.isPending}
            aria-invalid={!!validationErrors.name}
            aria-describedby={validationErrors.name ? "name-error" : undefined}
          />
          {validationErrors.name && (
            <p id="name-error" className="mt-1 text-sm text-red-400" role="alert">
              {validationErrors.name}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-200 mb-1">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange("email")}
            className={`w-full px-3 py-2 border rounded-md bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 ${getFieldErrorClass("email")}`}
            placeholder="Enter your email"
            disabled={createUser.isPending}
            aria-invalid={!!validationErrors.email}
            aria-describedby={validationErrors.email ? "email-error" : undefined}
          />
          {validationErrors.email && (
            <p id="email-error" className="mt-1 text-sm text-red-400" role="alert">
              {validationErrors.email}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-200 mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange("password")}
            className={`w-full px-3 py-2 border rounded-md bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 ${getFieldErrorClass("password")}`}
            placeholder="Enter your password"
            disabled={createUser.isPending}
            aria-invalid={!!validationErrors.password}
            aria-describedby={validationErrors.password ? "password-error password-help" : "password-help"}
          />
          {validationErrors.password && (
            <p id="password-error" className="mt-1 text-sm text-red-400" role="alert">
              {validationErrors.password}
            </p>
          )}
          <p id="password-help" className="mt-1 text-xs text-gray-300">
            Must be at least 8 characters with uppercase, lowercase, and numbers
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={createUser.isPending}
          className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {createUser.isPending ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      {/* Loading State */}
      {createUser.isPending && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-300">Creating your account...</p>
        </div>
      )}

      {/* Success Message */}
      {createUser.isSuccess && (
        <div className="mt-4 p-3 bg-green-100/20 border border-green-400/50 text-green-300 rounded" role="alert">
          Account created successfully!
        </div>
      )}

      {/* Error Message */}
      {createUser.isError && (
        <div className="mt-4 p-3 bg-red-100/20 border border-red-400/50 text-red-300 rounded" role="alert">
          Registration failed: {createUser.error.message}
        </div>
      )}
    </div>
  );
}
