"use client";

import dynamic from "next/dynamic";
import type { Dict } from "@/lib/i18n";

const SnakeGame = dynamic(() => import("./SnakeGame"), {
  ssr: false,
  loading: () => <div className="snake-shell" aria-hidden="true" />,
});

export default function LazySnakeGame({
  index,
  dict,
}: {
  index: number;
  dict: Dict["arcade"];
}) {
  return <SnakeGame index={index} dict={dict} />;
}
