/**
 * Password utility functions
 * 
 * This module provides secure password hashing and verification utilities
 * using bcryptjs. These utilities are used throughout the authentication
 * system to ensure passwords are stored securely.
 * 
 * Security considerations:
 * - Uses bcryptjs with salt rounds of 12 for strong security
 * - Never stores plain text passwords
 * - Provides consistent error handling
 * 
 * @fileoverview Password hashing utilities for HPN Hyperautomation Portal
 */

import bcrypt from "bcryptjs";

/**
 * Number of salt rounds for bcrypt hashing
 * 12 rounds provides a good balance between security and performance
 */
const SALT_ROUNDS = 12;

/**
 * Hashes a plain text password using bcrypt
 * 
 * @param password - The plain text password to hash
 * @returns Promise<string> - The hashed password
 * 
 * @example
 * ```typescript
 * const hashedPassword = await hashPassword("mySecurePassword123");
 * console.log(hashedPassword); // $2b$12$...
 * ```
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    console.error("Error hashing password:", error);
    throw new Error("Failed to hash password");
  }
}

/**
 * Verifies a plain text password against a hashed password
 * 
 * @param password - The plain text password to verify
 * @param hashedPassword - The hashed password to compare against
 * @returns Promise<boolean> - True if passwords match, false otherwise
 * 
 * @example
 * ```typescript
 * const isValid = await verifyPassword("mySecurePassword123", hashedPassword);
 * if (isValid) {
 *   console.log("Password is correct");
 * }
 * ```
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  try {
    const isValid = await bcrypt.compare(password, hashedPassword);
    return isValid;
  } catch (error) {
    console.error("Error verifying password:", error);
    // Return false instead of throwing to prevent information leakage
    return false;
  }
}

/**
 * Generates a random secure password
 * Useful for temporary passwords or password reset scenarios
 * 
 * @param length - The length of the password to generate (default: 12)
 * @returns string - A randomly generated password
 * 
 * @example
 * ```typescript
 * const tempPassword = generateRandomPassword(16);
 * console.log(tempPassword); // "aB3$kL9#mN2@pQ5!"
 * ```
 */
export function generateRandomPassword(length = 12): string {
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";
  const symbols = "!@#$%^&*";
  
  const allChars = lowercase + uppercase + numbers + symbols;
  
  let password = "";
  
  // Ensure at least one character from each category
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];
  
  // Fill the rest randomly
  for (let i = 4; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Shuffle the password
  return password.split("").sort(() => Math.random() - 0.5).join("");
}
