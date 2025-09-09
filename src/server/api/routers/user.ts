/**
 * User tRPC Router
 * 
 * This router handles all user-related operations including:
 * - User registration (createUser)
 * - User authentication (signIn) 
 * - User profile management
 * - User data retrieval
 * 
 * Following T3 Stack best practices:
 * - Uses Zod schemas for input validation
 * - Proper error handling with descriptive messages
 * - Secure password handling with bcrypt
 * - Type-safe procedures with tRPC
 * - Database operations through Prisma
 * 
 * Security considerations:
 * - Passwords are hashed before storage
 * - Sensitive data is never returned in responses
 * - Input validation prevents injection attacks
 * - Proper error messages without information leakage
 * 
 * @fileoverview User management router for HPN Hyperautomation Portal
 */

import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { createTRPCRouter, publicProcedure, protectedProcedure } from "~/server/api/trpc";
import { hashPassword, verifyPassword } from "~/server/utils/password";
import {
  CreateUserSchema,
  SignInUserSchema,
  UpdateUserProfileSchema,
  type CreateUserResponse,
  type AuthResponse,
} from "~/types/user";

/**
 * User router with comprehensive user management procedures
 */
export const userRouter = createTRPCRouter({
  /**
   * Create a new user account
   * 
   * This procedure:
   * 1. Validates input data using Zod schema
   * 2. Checks if user already exists
   * 3. Hashes the password securely
   * 4. Creates the user in the database
   * 5. Returns sanitized user data
   * 
   * @throws CONFLICT - If user with email already exists
   * @throws INTERNAL_SERVER_ERROR - If database operation fails
   */
  createUser: publicProcedure
    .input(CreateUserSchema)
    .mutation(async ({ ctx, input }): Promise<CreateUserResponse> => {
      const { email, password, name } = input;

      try {
        // Check if user already exists
        const existingUser = await ctx.db.user.findUnique({
          where: { email },
        });

        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "A user with this email already exists",
          });
        }

        // Hash the password
        const hashedPassword = await hashPassword(password);

        // Create the user
        const newUser = await ctx.db.user.create({
          data: {
            email,
            name,
            password: hashedPassword,
          },
          select: {
            id: true,
            email: true,
            name: true,
            emailVerified: true,
            image: true,
            createdAt: true,
            updatedAt: true,
            // Explicitly exclude password from selection
          },
        });

        // Assert that email is not null since we just created the user with an email
        const userWithEmail = {
          ...newUser,
          email: newUser.email!,
        };

        return {
          user: userWithEmail,
          message: "User created successfully",
        };
      } catch (error) {
        // Re-throw TRPCError as-is
        if (error instanceof TRPCError) {
          throw error;
        }

        // Handle other errors
        console.error("Error creating user:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create user",
        });
      }
    }),

  /**
   * Sign in a user with email and password
   * 
   * This procedure:
   * 1. Validates input credentials
   * 2. Finds user by email
   * 3. Verifies password
   * 4. Returns sanitized user data
   * 
   * Note: This is primarily used for credential validation.
   * Actual session management is handled by NextAuth.
   * 
   * @throws UNAUTHORIZED - If credentials are invalid
   * @throws NOT_FOUND - If user doesn't exist
   */
  signIn: publicProcedure
    .input(SignInUserSchema)
    .mutation(async ({ ctx, input }): Promise<AuthResponse> => {
      const { email, password } = input;

      try {
        // Find user by email
        const user = await ctx.db.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            emailVerified: true,
            image: true,
            password: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        if (!user) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User not found",
          });
        }

        if (!user.password) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid authentication method",
          });
        }

        // Verify password
        const isValidPassword = await verifyPassword(password, user.password);

        if (!isValidPassword) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid credentials",
          });
        }

        // Return user data without password and ensure email is not null
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _, ...sanitizedUser } = user;
        const userWithEmail = {
          ...sanitizedUser,
          email: sanitizedUser.email!,
        };

        return {
          user: userWithEmail,
          message: "Authentication successful",
        };
      } catch (error) {
        // Re-throw TRPCError as-is
        if (error instanceof TRPCError) {
          throw error;
        }

        // Handle other errors
        console.error("Error signing in user:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Authentication failed",
        });
      }
    }),

  /**
   * Get current user profile
   * 
   * This procedure returns the current authenticated user's profile.
   * Requires authentication.
   * 
   * @throws UNAUTHORIZED - If user is not authenticated
   */
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    try {
      const user = await ctx.db.user.findUnique({
        where: { id: ctx.session.user.id },
        select: {
          id: true,
          email: true,
          name: true,
          emailVerified: true,
          image: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Ensure email is not null for the return type
      const userWithEmail = {
        ...user,
        email: user.email!,
      };

      return userWithEmail;
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }

      console.error("Error fetching user profile:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch user profile",
      });
    }
  }),

  /**
   * Update user profile
   * 
   * This procedure allows authenticated users to update their profile information.
   * 
   * @throws UNAUTHORIZED - If user is not authenticated
   * @throws NOT_FOUND - If user doesn't exist
   */
  updateProfile: protectedProcedure
    .input(UpdateUserProfileSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const updatedUser = await ctx.db.user.update({
          where: { id: ctx.session.user.id },
          data: input,
          select: {
            id: true,
            email: true,
            name: true,
            emailVerified: true,
            image: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        // Ensure email is not null for the return type
        const userWithEmail = {
          ...updatedUser,
          email: updatedUser.email!,
        };

        return {
          user: userWithEmail,
          message: "Profile updated successfully",
        };
      } catch (error) {
        console.error("Error updating user profile:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update profile",
        });
      }
    }),

  /**
   * Get all users (Admin only - for future use)
   * 
   * This procedure returns a list of all users.
   * Currently protected but can be enhanced with role-based access control.
   * 
   * @throws UNAUTHORIZED - If user is not authenticated
   */
  getAllUsers: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(10),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const users = await ctx.db.user.findMany({
          take: input.limit,
          skip: input.offset,
          select: {
            id: true,
            email: true,
            name: true,
            emailVerified: true,
            image: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        });

        const totalCount = await ctx.db.user.count();

        return {
          users,
          totalCount,
          hasMore: input.offset + input.limit < totalCount,
        };
      } catch (error) {
        console.error("Error fetching users:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch users",
        });
      }
    }),

  /**
   * Check if email exists
   * 
   * This procedure checks if an email is already registered.
   * Useful for form validation and user registration flows.
   */
  checkEmailExists: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .query(async ({ ctx, input }) => {
      try {
        const user = await ctx.db.user.findUnique({
          where: { email: input.email },
          select: { id: true },
        });

        return { exists: !!user };
      } catch (error) {
        console.error("Error checking email:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to check email",
        });
      }
    }),
});
