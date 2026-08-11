import RevealStagger from "@/components/fx/RevealStagger";
import LazySnakeGame from "@/components/game/LazySnakeGame";
import type { Dict } from "@/lib/i18n";

export default function Arcade({ index, dict }: { index: number; dict: Dict }) {
  return (
    <section className="cx-section arcade-section">
      <RevealStagger index={index} className="arcade-section__content flex min-h-0 w-full">
        <LazySnakeGame index={index} dict={dict.arcade} />
      </RevealStagger>
    </section>
  );
}
