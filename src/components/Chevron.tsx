type Dir = 'up' | 'down' | 'left' | 'right';

type Props = {
  dir: Dir;
  size?: number;
};

const ROTATION: Record<Dir, number> = {
  down: 0,
  up: 180,
  right: -90,
  left: 90,
};

export function Chevron({ dir, size = 12 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{
        transform: `rotate(${ROTATION[dir]}deg)`,
        transition: 'transform 0.15s',
        display: 'block',
      }}
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}
