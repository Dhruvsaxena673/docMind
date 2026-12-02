import { isAxiosError } from "axios";

export const getErrorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Cannot reach the server. It may be waking up, please try again in a minute.";
    }

    const data = error.response.data as { message?: string } | string | undefined;
    if (typeof data === "object" && data?.message) {
      return data.message;
    }

    return `Server error (${error.response.status}). Please try again.`;
  }

  return error instanceof Error ? error.message : "Something went wrong";
};