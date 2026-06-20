import Image from "next/image";
import Link from "next/link";
import type { Topic } from "@/types";
import { cn } from "@/lib/utils";

export function TopicCard({
  topic,
  size = "md",
}: {
  topic: Topic;
  size?: "sm" | "md" | "grid";
}) {
  const dims =
    size === "grid"
      ? "w-full aspect-[4/3]"
      : size === "sm"
      ? "h-24 w-40 shrink-0"
      : "h-28 w-48 shrink-0";

  return (
    <Link href={`/topics/${topic.slug}`} className="group block">
      <div className={cn("relative overflow-hidden rounded-2xl shadow-glow-sm transition-transform group-active:scale-95", dims)}>
        {topic.artworkUrl ? (
          <Image src={topic.artworkUrl} alt={topic.title} fill className="object-cover" sizes="200px" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-violet-dim to-plum" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/10 to-transparent" />
        <span className="absolute bottom-2 left-3 font-display text-base text-bone">{topic.title}</span>
      </div>
    </Link>
  );
}
