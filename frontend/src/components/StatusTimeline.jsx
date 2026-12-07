import { Check } from 'lucide-react';

const STEPS = ['Pending', 'Accepted', 'Collector Assigned', 'In Progress', 'Completed'];

export default function StatusTimeline({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 px-3 py-2 rounded-xl border border-red-200">
        <span>This pickup request was cancelled.</span>
      </div>
    );
  }

  const currentIdx = Math.max(0, STEPS.indexOf(status));

  return (
    <div className="w-full py-2">
      <div className="flex items-center justify-between gap-1">
        {STEPS.map((step, index) => {
          const isDone = index <= currentIdx;
          const isCurrent = index === currentIdx;
          return (
            <div key={step} className="flex-1 flex flex-col items-center relative">
              <div className="flex items-center w-full">
                {index > 0 && (
                  <div
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      index <= currentIdx ? 'bg-forest-700' : 'bg-beige-300'
                    }`}
                  />
                )}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-all ${
                    isDone
                      ? 'bg-forest-800 text-white shadow-sm'
                      : 'bg-beige-200 text-stone-500 border border-beige-300'
                  } ${isCurrent ? 'ring-4 ring-leaf-100' : ''}`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : index + 1}
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      index < currentIdx ? 'bg-forest-700' : 'bg-beige-300'
                    }`}
                  />
                )}
              </div>
              <span
                className={`mt-1.5 text-[10px] sm:text-[11px] text-center leading-tight ${
                  isDone ? 'font-semibold text-forest-900' : 'text-stone-500'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
