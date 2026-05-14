type Props = {
  size?: number;
};

export function Logo({ size = 28 }: Props) {
  return (
    <img
      src="/favicon.svg"
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
      draggable={false}
    />
  );
}
