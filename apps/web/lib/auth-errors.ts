import { ApiError } from "@/lib/api";

type AuthContext = "login" | "signup";

const signupMessages: Record<string, string> = {
  "All fields are required":
    "Please complete every field before creating your workspace.",
  "Email already in use":
    "This email is already registered. Sign in instead, or use a different email.",
};

const loginMessages: Record<string, string> = {
  "Email and password are required":
    "Please enter both your email and password.",
  "Invalid credentials":
    "That email or password doesn't look right. Check your details and try again.",
};

export function getAuthErrorMessage(
  error: unknown,
  context: AuthContext,
): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return "We couldn't reach the server. Make sure the API is running, then try again.";
    }

    if (error.status >= 500) {
      return "Something went wrong on our side. Please wait a moment and try again.";
    }

    const mapped =
      context === "signup"
        ? signupMessages[error.message]
        : loginMessages[error.message];

    if (mapped) return mapped;

    if (error.status === 401 && context === "login") {
      return loginMessages["Invalid credentials"];
    }

    if (error.status === 400) {
      return error.message;
    }

    return error.message;
  }

  if (error instanceof TypeError) {
    return "We couldn't reach the server. Make sure the API is running, then try again.";
  }

  return context === "signup"
    ? "We couldn't create your workspace. Please try again."
    : "We couldn't sign you in. Please try again.";
}
