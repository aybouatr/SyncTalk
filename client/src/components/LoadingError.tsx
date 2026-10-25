
export function LoadingError({ message }: { message: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <p className="text-center text-sm text-slate-500">{message}</p>
    </div>
  );
}