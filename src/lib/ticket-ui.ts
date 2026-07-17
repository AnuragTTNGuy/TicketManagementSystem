import type { TicketPriority, TicketStatus, User } from "@/types/ticket";

export const priorityStyles: Record<TicketPriority, string> = {
  low: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  medium:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
  urgent: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export const statusStyles: Record<TicketStatus, string> = {
  open: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  in_progress:
    "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200",
  resolved: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  closed: "bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100",
  cancelled:
    "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export function formatLabel(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getUserId(user: User | string | null | undefined): string {
  if (!user) {
    return "";
  }

  if (typeof user === "string") {
    return user;
  }

  return user._id;
}

export function getUserName(user: User | string | null | undefined): string {
  if (!user || typeof user === "string") {
    return "Unknown";
  }

  return user.name;
}
