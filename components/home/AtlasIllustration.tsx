import Image from "next/image";

type AtlasIllustrationProps = {
  scene: "harbor" | "transfer" | "quay" | "lift";
  caption: string;
  sizes: string;
  preload?: boolean;
};

export default function AtlasIllustration({
  scene,
  caption,
  sizes,
  preload = false,
}: AtlasIllustrationProps) {
  return (
    <figure className="atlas-illustration">
      <Image
        src={`/images/atlas-illustrations/${scene}.webp`}
        alt=""
        width={1536}
        height={1024}
        sizes={sizes}
        preload={preload}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
