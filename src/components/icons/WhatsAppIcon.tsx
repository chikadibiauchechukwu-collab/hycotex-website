interface WhatsAppIconProps {
  className?: string;
}

/**
 * Recognizable WhatsApp logo icon with smooth hover transition support when
 * nested inside a `.group` button or link.
 */
export function WhatsAppIcon({ className = 'h-4 w-4' }: WhatsAppIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0 ${className}`}
    >
      <path d="M12.031 2C6.51 2 2.02 6.49 2.02 12.011c0 1.764.461 3.485 1.337 5.002L2 22l5.106-1.339a9.97 9.97 0 0 0 4.925 1.301h.004c5.52 0 10.01-4.49 10.01-10.011C22.045 6.49 17.552 2 12.031 2Zm5.826 14.228c-.245.692-1.425 1.322-1.976 1.404-.503.076-1.139.108-1.838-.115-.424-.135-.969-.314-1.666-.615-2.931-1.265-4.845-4.217-4.991-4.412-.146-.195-1.192-1.586-1.192-3.025 0-1.439.754-2.146 1.022-2.439.268-.292.585-.366.78-.366.195 0 .39.002.56.01.18.009.421-.068.659.503.245.585.83 2.025.903 2.172.073.146.122.317.024.512-.097.195-.146.317-.292.488-.146.17-.308.38-.439.512-.146.146-.299.305-.129.598.171.292.758 1.251 1.628 2.026 1.119.998 2.062 1.307 2.354 1.454.293.146.464.122.635-.073.171-.195.732-.854.927-1.147.195-.292.39-.244.659-.146.268.097 1.707.805 2 .951.292.147.487.22.56.342.073.122.073.708-.172 1.4Z" />
    </svg>
  );
}
