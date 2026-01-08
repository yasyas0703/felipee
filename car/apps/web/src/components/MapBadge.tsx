export function MapBadge(props: { label: string }) {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center text-blue-600">
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <path
          d="M32 18 L68 12 L90 30 L104 56 L84 88 L56 104 L22 86 L14 54 Z"
          fill="white"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
      <span className="relative text-2xl font-extrabold tracking-tight text-blue-700">
        {props.label}
      </span>
    </div>
  );
}
