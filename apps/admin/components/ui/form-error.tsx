export function FormError({ message }: { message: string | null }) {
  return message ? <p role="alert" className="rounded-control border border-destructive/30 bg-destructive/5 p-3 text-sm leading-6 text-destructive">{message}</p> : null;
}
