export function AssistantTypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-3 py-2" aria-label="Assistant is typing">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-400 [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-400 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-400 [animation-delay:300ms]" />
    </div>
  );
}
