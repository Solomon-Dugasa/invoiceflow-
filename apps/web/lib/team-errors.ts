import { ApiError } from "@/lib/api";

const teamMessages: Record<string, string> = {
  "Email and role are required": "Please enter an email address and choose a role.",
  "Role must be ACCOUNTANT or VIEWER": "Choose Accountant or Viewer for the invite.",
  "A user with this email already exists":
    "Someone with this email already has an account.",
  "An active invite has already been sent to this email":
    "An invite was already sent to this email. Check pending invites below.",
  "You cannot change your own role": "You can't change your own role.",
  "Cannot change the role of the workspace owner":
    "The workspace owner's role can't be changed.",
  "You cannot remove yourself from the workspace":
    "You can't remove yourself from the workspace.",
  "Cannot remove the workspace owner":
    "The workspace owner can't be removed.",
  "Member not found": "This team member could not be found.",
  "Invite not found": "This invite could not be found.",
  "Invalid invite link": "This invite link is invalid or no longer available.",
  "This invite has already been used":
    "This invite has already been used. Try signing in instead.",
  "This invite has expired. Please ask for a new one.":
    "This invite has expired. Ask the workspace owner to send a new one.",
  "Token, name and password are required":
    "Please enter your name and password to join the workspace.",
};

export function getTeamErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return "We couldn't reach the server. Make sure the API is running.";
    }

    if (error.status === 403) {
      return "You don't have permission to manage the team.";
    }

    if (error.status >= 500) {
      return "Something went wrong. Please try again in a moment.";
    }

    return teamMessages[error.message] ?? error.message;
  }

  return "Something went wrong. Please try again.";
}
