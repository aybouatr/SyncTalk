export default function Loading({ message }: { message?: string }) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500 font-medium">{message || "Loading your data..."}</p>
      </div>
    );
} 