import Image from "next/image";

type AtlasIllustrationProps = {
  scene: "harbor" | "transfer" | "quay" | "lift" | "lift-study" | "warehouse" | "rail" | "air" | "corner";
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
    <figure className="atlas-illustration" data-scene={scene}>
      <Image
        src={`/images/atlas-port-h06/${scene === "lift" || scene === "lift-study" ? "clear/" : ""}${scene}.webp`}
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
