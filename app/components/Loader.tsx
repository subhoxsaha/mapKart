'use client';
export default function Loader({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3.5">
      <div className="loader text-blue-600" />
      {text && (
        <p className="text-xs sm:text-sm text-slate-500 font-semibold tracking-wide">
          {text}
        </p>
      )}
    </div>
  );
}
