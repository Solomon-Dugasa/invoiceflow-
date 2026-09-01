import { ApiError } from "@/lib/api";

const clientMessages: Record<string, string> = {
  "Name and email are required": "Please enter a client name and email address.",
  "Client not found": "This client could not be found. It may have been removed.",
};

export function getClientErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return "We couldn't reach the server. Make sure the API is running.";
    }

    if (error.status === 403) {
      return "You don't have permission to perform this action.";
    }

    if (error.status >= 500) {
      return "Something went wrong. Please try again in a moment.";
    }

    return clientMessages[error.message] ?? error.message;
  }

  return "Something went wrong. Please try again.";
}
