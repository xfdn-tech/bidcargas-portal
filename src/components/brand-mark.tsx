import Image from "next/image";

type BrandMarkProps = {
  size?: number;
  className?: string;
};

export function BrandMark({ size = 36, className }: BrandMarkProps) {
  return (
    <Image
      src="/brand-mark.png"
      alt=""
      width={size}
      height={size}
      className={className ?? "h-9 w-9"}
      aria-hidden
      priority
    />
  );
}
