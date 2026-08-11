import RevealStagger from "@/components/fx/RevealStagger";
import SnakeGame from "@/components/game/SnakeGame";
import type { Dict } from "@/lib/i18n";

export default function Arcade({ index, dict }: { index: number; dict: Dict }) {
  return (
    <section className="cx-section arcade-section">
      <RevealStagger index={index} className="arcade-section__content flex min-h-0 w-full">
        <SnakeGame index={index} dict={dict.arcade} />
      </RevealStagger>
    </section>
  );
}
