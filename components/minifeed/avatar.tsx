import { cn } from "@/lib/utils";

type AvatarProps = {
  name: string;
  imageUrl?: string | null;
  className?: string;
};

export function Avatar({ name, imageUrl, className }: AvatarProps) {
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? "M";

  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- future remote avatars are user data.
      <img
        src={imageUrl}
        alt=""
        className={cn(
          "h-10 w-10 shrink-0 rounded-full border object-cover",
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-secondary text-sm font-semibold text-secondary-foreground",
        className,
      )}
    >
      {initial}
    </span>
  );
}
