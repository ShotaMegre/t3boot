/**
 * User-related types and interfaces
 * 
 * This file contains all user-related type definitions that can be shared
 * across different modules, components, and forms throughout the application.
 * 
 * Following T3 Stack best practices:
 * - All types are strictly typed
 * - Zod schemas for runtime validation
 * - Separation of concerns between database models and API contracts
 * 
 * @fileoverview User type definitions for HPN Hyperautomation Portal
 */

import { z } from "zod";

/**
 * Base user information schema
 * Used for user creation and updates
 */
export const CreateUserSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email address")
    .min(1, "Email is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  name: z
    .string()
    .min(2, "Name must be at least 2 characters long")
    .max(100, "Name cannot exceed 100 characters"),
});

/**
 * User sign-in schema
 * Used for authentication
 */
export const SignInUserSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email address")
    .min(1, "Email is required"),
  password: z
    .string()
    .min(1, "Password is required"),
});

/**
 * Public user information schema
 * Used for displaying user information (excludes sensitive data)
 */
export const PublicUserSchema = z.object({
  id: z.string(),
  email: z.string().email().nullable(),
  name: z.string().nullable(),
  emailVerified: z.date().nullable(),
  image: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * User profile update schema
 * Used for updating user profile information
 */
export const UpdateUserProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters long")
    .max(100, "Name cannot exceed 100 characters")
    .optional(),
  image: z.string().url("Please enter a valid image URL").optional(),
});

// Type exports for TypeScript usage
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type SignInUserInput = z.infer<typeof SignInUserSchema>;
export type PublicUser = z.infer<typeof PublicUserSchema>;
export type UpdateUserProfileInput = z.infer<typeof UpdateUserProfileSchema>;

/**
 * Authentication response type
 * Used by the authentication system to return user data
 */
export interface AuthResponse {
  user: PublicUser;
  message: string;
}

/**
 * User creation response type
 * Used when creating new users
 */
export interface CreateUserResponse {
  user: PublicUser;
  message: string;
}

/**
 * Error response type for user operations
 */
export interface UserErrorResponse {
  error: string;
  code: "VALIDATION_ERROR" | "USER_EXISTS" | "USER_NOT_FOUND" | "INVALID_CREDENTIALS" | "INTERNAL_ERROR";
}
