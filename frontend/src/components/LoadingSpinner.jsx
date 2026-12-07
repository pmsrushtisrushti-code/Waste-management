import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-forest-800">
      <div className="p-3 rounded-2xl bg-leaf-100/80 shadow-sm">
        <Loader2 className="w-7 h-7 animate-spin text-forest-700" />
      </div>
      <p className="text-sm font-medium text-forest-700">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-beige-100 flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
