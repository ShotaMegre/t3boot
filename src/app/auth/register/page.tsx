/**
 * Registration Page
 * 
 * This page provides user registration functionality using the
 * UserRegistrationForm component. It includes navigation back to
 * the sign-in page and follows the same design pattern.
 */

"use client";

import Link from "next/link";
import { UserRegistrationForm } from "~/app/_components/user-registration-form";

export default function Register() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c]">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-white mb-2">
            Join HPN&apos;s Hyperautomation Portal
          </h1>
          <p className="text-sm text-gray-300">
            Create your account to get started
          </p>
        </div>

        {/* Registration Form */}
        <div className="rounded-xl bg-white/10 p-8 shadow-lg backdrop-blur-sm">
          <UserRegistrationForm />
        </div>

        {/* Navigation to Sign In */}
        <div className="text-center">
          <p className="text-sm text-gray-300">
            Already have an account?{" "}
            <Link 
              href="/auth/signin" 
              className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
