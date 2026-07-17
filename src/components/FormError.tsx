interface FormErrorProps {
  message?: string | null;
}

export function FormError({ message }: FormErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
    >
      {message}
    </p>
  );
}

interface FieldErrorProps {
  message?: string;
}

export function FieldError({ message }: FieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p role="alert" className="text-sm text-red-600">
      {message}
    </p>
  );
}

export function fieldInputClass(hasError: boolean) {
  return hasError
    ? "w-full rounded-lg border border-red-400 bg-red-50/40 px-3 py-2 dark:border-red-700 dark:bg-red-950/20"
    : "w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2";
}
