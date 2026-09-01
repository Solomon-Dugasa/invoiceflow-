import { ApiError } from "@/lib/api";

const invoiceMessages: Record<string, string> = {
  "Client, due date and at least one item are required":
    "Choose a client, due date, and at least one line item.",
  "Client not found": "The selected client could not be found.",
  "Invoice not found": "This invoice could not be found.",
};

export function getInvoiceErrorMessage(error: unknown): string {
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

    if (invoiceMessages[error.message]) {
      return invoiceMessages[error.message];
    }

    if (error.message.startsWith("Cannot edit")) {
      return "Only draft invoices can be edited.";
    }

    if (error.message.startsWith("Cannot delete")) {
      return "Only draft invoices can be deleted.";
    }

    return error.message;
  }

  return "Something went wrong. Please try again.";
}
