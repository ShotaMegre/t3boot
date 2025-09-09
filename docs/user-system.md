# User Authentication System Documentation

## Overview

This document provides comprehensive documentation for the user authentication system implemented in HPN's Hyperautomation Portal. The system is built following T3 Stack best practices and provides secure user registration, authentication, and profile management.

## Architecture

The user system consists of several key components:

### 1. **Type Definitions** (`src/types/user.ts`)
- **Purpose**: Centralized type definitions and Zod schemas for user-related operations
- **Key Features**:
  - Input validation schemas for user creation and sign-in
  - Type-safe interfaces for API responses
  - Consistent error handling types

### 2. **Password Utilities** (`src/server/utils/password.ts`)
- **Purpose**: Secure password hashing and verification
- **Key Features**:
  - bcrypt with 12 salt rounds for strong security
  - Password verification utilities
  - Random password generation for admin use

### 3. **User Router** (`src/server/api/routers/user.ts`)
- **Purpose**: tRPC procedures for user management
- **Key Features**:
  - User registration and authentication
  - Profile management
  - Admin user listing
  - Email existence checking

### 4. **NextAuth Configuration** (`src/server/auth/config.ts`)
- **Purpose**: Authentication configuration using NextAuth.js
- **Key Features**:
  - Database-backed authentication
  - Credentials provider integration
  - Session management

## Database Schema

The User model includes the following fields:

```prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  password      String?   // For credentials-based authentication
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  accounts      Account[]
  sessions      Session[]
  posts         Post[]
}
```

## API Endpoints

### User Registration

```typescript
// Create a new user
const result = await api.user.createUser.mutate({
  email: "user@example.com",
  password: "SecurePass123",
  name: "John Doe"
});
```

**Response:**
```typescript
{
  user: PublicUser,
  message: "User created successfully"
}
```

### User Authentication

```typescript
// Sign in a user
const result = await api.user.signIn.mutate({
  email: "user@example.com",
  password: "SecurePass123"
});
```

**Response:**
```typescript
{
  user: PublicUser,
  message: "Authentication successful"
}
```

### Profile Management

```typescript
// Get current user profile (requires authentication)
const profile = await api.user.getProfile.useQuery();

// Update user profile (requires authentication)
const result = await api.user.updateProfile.mutate({
  name: "Updated Name",
  image: "https://example.com/avatar.jpg"
});
```

### Admin Operations

```typescript
// Get all users with pagination (requires authentication)
const users = await api.user.getAllUsers.useQuery({
  limit: 10,
  offset: 0
});

// Check if email exists
const exists = await api.user.checkEmailExists.useQuery({
  email: "test@example.com"
});
```

## Security Features

### Password Security
- **Hashing**: bcrypt with 12 salt rounds
- **Validation**: Minimum 8 characters, must include uppercase, lowercase, and numbers
- **Storage**: Plain text passwords are never stored

### Input Validation
- **Zod Schemas**: All inputs are validated using Zod schemas
- **Type Safety**: Full TypeScript support with strict typing
- **Error Handling**: Descriptive error messages without information leakage

### Authentication Flow
1. User provides credentials
2. Input validation using Zod schemas
3. Database lookup for user
4. Password verification using bcrypt
5. Session creation via NextAuth.js
6. JWT token generation for subsequent requests

## Error Handling

The system uses consistent error codes and messages:

### Error Codes
- `CONFLICT`: User already exists
- `UNAUTHORIZED`: Invalid credentials
- `NOT_FOUND`: User not found
- `VALIDATION_ERROR`: Input validation failed
- `INTERNAL_SERVER_ERROR`: Server-side error

### Example Error Response
```typescript
{
  error: "A user with this email already exists",
  code: "CONFLICT"
}
```

## Best Practices for Junior Developers

### 1. Type Safety
Always use the provided type definitions:

```typescript
import { CreateUserInput, PublicUser } from "~/types/user";

// Good: Type-safe input
const userData: CreateUserInput = {
  email: "user@example.com",
  password: "SecurePass123",
  name: "John Doe"
};

// Bad: Untyped object
const userData = {
  email: "user@example.com",
  // Missing required fields
};
```

### 2. Error Handling
Always handle errors properly:

```typescript
try {
  const user = await api.user.createUser.mutate(userData);
  // Handle success
} catch (error) {
  if (error instanceof TRPCError) {
    // Handle specific TRPC errors
    console.error("User creation failed:", error.message);
  }
}
```

### 3. Input Validation
Use Zod schemas for validation:

```typescript
import { CreateUserSchema } from "~/types/user";

// Validate input before processing
const validatedData = CreateUserSchema.parse(userInput);
```

### 4. Security Considerations
- Never log or expose passwords
- Always use the password utilities for hashing
- Validate all inputs on both client and server side
- Use TypeScript strict mode

## Usage Examples

### Frontend Component Example

```typescript
"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { CreateUserInput } from "~/types/user";

export function UserRegistrationForm() {
  const [formData, setFormData] = useState<CreateUserInput>({
    email: "",
    password: "",
    name: ""
  });

  const createUser = api.user.createUser.useMutation({
    onSuccess: (data) => {
      console.log("User created:", data.user);
    },
    onError: (error) => {
      console.error("Registration failed:", error.message);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createUser.mutateAsync(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
}
```

### Server-side Usage Example

```typescript
import { createCaller } from "~/server/api/root";
import { createTRPCContext } from "~/server/api/trpc";

// Create a server-side caller
const ctx = await createTRPCContext({ req, res });
const caller = createCaller(ctx);

// Use the API server-side
const user = await caller.user.createUser({
  email: "admin@example.com",
  password: "SecureAdminPass123",
  name: "Admin User"
});
```

## Testing

### Unit Tests Example

```typescript
import { hashPassword, verifyPassword } from "~/server/utils/password";

describe("Password utilities", () => {
  it("should hash and verify passwords correctly", async () => {
    const password = "TestPassword123";
    const hashed = await hashPassword(password);
    
    expect(hashed).not.toBe(password);
    
    const isValid = await verifyPassword(password, hashed);
    expect(isValid).toBe(true);
    
    const isInvalid = await verifyPassword("WrongPassword", hashed);
    expect(isInvalid).toBe(false);
  });
});
```

## Migration Guide

If you're migrating from the old mock user system:

1. **Run the database migration**:
   ```bash
   yarn db:generate
   ```

2. **Update any existing user references** to use the new database-backed system

3. **Replace mock user data** with real user creation calls:
   ```typescript
   // Old: Mock users
   const mockUsers = [{ id: "1", email: "admin@example.com" }];
   
   // New: Create real users
   await api.user.createUser.mutate({
     email: "admin@example.com",
     password: "SecurePass123",
     name: "Admin User"
   });
   ```

## Future Enhancements

The system is designed to be extensible. Future enhancements could include:

- **Role-based Access Control (RBAC)**
- **Email verification workflow**
- **Password reset functionality**
- **Social authentication providers**
- **Two-factor authentication (2FA)**
- **User activity logging**

## Support

For questions or issues with the user system:

1. Check this documentation first
2. Review the type definitions in `src/types/user.ts`
3. Look at the router implementation in `src/server/api/routers/user.ts`
4. Consult the T3 Stack documentation for general patterns
