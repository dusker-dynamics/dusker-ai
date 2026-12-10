import Image from "next/image";
import styles from "./partner-brands.module.css";

const partnerBrands = [
  {
    name: "Databricks",
    src: "/brand/databricks.png",
    width: 569,
    height: 88,
    className: "max-w-44",
  },
  {
    name: "Shaip",
    src: "/brand/shaip.png",
    width: 329,
    height: 118,
    className: "max-w-28",
  },
  {
    name: "SuperAnnotate",
    src: "/brand/superannotate.png",
    width: 393,
    height: 80,
    className: "max-w-40",
  },
  {
    name: "Sureform",
    src: "/brand/sureform.png",
    width: 384,
    height: 49,
    className: "max-w-40",
  },
] as const;

export function PartnerBrands() {
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-neutral-800 bg-neutral-800 md:grid-cols-4">
      {partnerBrands.map((brand) => (
        <li
          key={brand.name}
          className={`${styles.tile} isolate flex h-24 min-w-0 items-center justify-center px-5 text-white md:h-32 md:px-8`}
        >
          <Image
            src={brand.src}
            alt={brand.name}
            width={brand.width}
            height={brand.height}
            className={`h-8 w-full object-contain mix-blend-screen ${brand.className}`}
          />
        </li>
      ))}
    </ul>
  );
}
