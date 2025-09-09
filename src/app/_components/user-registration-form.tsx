/**
 * User Registration Form Component
 * 
 * This component demonstrates how to use the user management system
 * for user registration. It showcases:
 * - Type-safe form handling with Zod validation
 * - tRPC mutation usage
 * - Error handling best practices
 * - Form state management
 * 
 * This serves as a reference implementation for junior developers
 * to understand how to integrate with the user system.
 * 
 * @fileoverview User registration form example component
 */

"use client";

import { useState } from "react";
import { ZodError } from "zod";
import { api } from "~/trpc/react";
import { CreateUserSchema, type CreateUserInput } from "~/types/user";

/**
 * User Registration Form Component
 * 
 * Example usage:
 * ```tsx
 * import { UserRegistrationForm } from "~/app/_components/user-registration-form";
 * 
 * export default function RegisterPage() {
 *   return (
 *     <div>
 *       <h1>Create Account</h1>
 *       <UserRegistrationForm />
 *     </div>
 *   );
 * }
 * ```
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

  // tRPC mutation for user creation
  const createUser = api.user.createUser.useMutation({
    onSuccess: (data) => {
      console.log("User created successfully:", data.user);
      alert(`Welcome, ${data.user.name}! Your account has been created.`);
      
      // Reset form
      setFormData({ email: "", password: "", name: "" });
      setValidationErrors({});
    },
    onError: (error) => {
      console.error("User creation failed:", error);
      alert(`Registration failed: ${error.message}`);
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
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value,
    }));

    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Create Account</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            value={formData.name}
            onChange={handleInputChange("name")}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              validationErrors.name ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter your full name"
            disabled={createUser.isPending}
          />
          {validationErrors.name && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange("email")}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              validationErrors.email ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter your email"
            disabled={createUser.isPending}
          />
          {validationErrors.email && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.email}</p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange("password")}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              validationErrors.password ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter your password"
            disabled={createUser.isPending}
          />
          {validationErrors.password && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Must be at least 8 characters with uppercase, lowercase, and numbers
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={createUser.isPending}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {createUser.isPending ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      {/* Loading State */}
      {createUser.isPending && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">Creating your account...</p>
        </div>
      )}

      {/* Success Message */}
      {createUser.isSuccess && (
        <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
          Account created successfully!
        </div>
      )}

      {/* Error Message */}
      {createUser.isError && (
        <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {createUser.error.message}
        </div>
      )}
    </div>
  );
}
