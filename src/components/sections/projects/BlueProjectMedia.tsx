import Image from "next/image";
import styles from "./BlueProjectMedia.module.css";

export type IPhoneFrameProps = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
};

export function IPhoneFrame({ src, alt, sizes, priority = false }: IPhoneFrameProps) {
  return (
    <div className={styles.frame}>
      <div className={styles.screen}>
        <Image
          src={src}
          alt={alt}
          fill
          className={styles.image}
          sizes={sizes}
          priority={priority}
        />
        <span className={styles.island} aria-hidden="true" />
      </div>
    </div>
  );
}

export function BlueProjectPair({
  sources,
  alt,
  detail = false,
}: {
  sources: readonly [string, string];
  alt: string;
  detail?: boolean;
}) {
  return (
    <div className={`${styles.pair}${detail ? ` ${styles.detailPair}` : ""}`}>
      {sources.map((src, index) => (
        <IPhoneFrame
          key={src}
          src={src}
          alt={`${alt} — ${index === 0 ? "voz" : "chat"}`}
          sizes={detail ? "(max-width: 639px) 38vw, 260px" : "(max-width: 767px) 34vw, 230px"}
          priority={detail}
        />
      ))}
    </div>
  );
}

export function BlueProjectGalleryFrame({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  return (
    <div className={styles.galleryFrame}>
      <IPhoneFrame src={src} alt={alt} sizes="(max-width: 639px) 62vw, 220px" />
    </div>
  );
}

export const blueProjectMediaStyles = {
  galleryItem: styles.galleryItem,
};
