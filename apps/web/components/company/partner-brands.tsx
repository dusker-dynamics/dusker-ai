import Image from "next/image";

// Invert the dark-background assets into monochrome marks for the light canvas.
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
    <ul className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-4">
      {partnerBrands.map((brand) => (
        <li
          key={brand.name}
          className="flex h-24 min-w-0 items-center justify-center bg-background px-5 md:h-32 md:px-8"
        >
          <Image
            src={brand.src}
            alt={brand.name}
            width={brand.width}
            height={brand.height}
            className={`h-8 w-full object-contain grayscale invert mix-blend-multiply ${brand.className}`}
          />
        </li>
      ))}
    </ul>
  );
}
