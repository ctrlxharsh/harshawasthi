import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "next-sanity";
import { httpUrl } from "@/lib/links";
import type { Media } from "@/lib/types";

export const portableComponents: PortableTextComponents = {
  types: {
    media: ({ value }: { value: Media }) =>
      value.url ? (
        <figure>
          <img src={value.url} alt={value.alt || ""} />
          {value.caption && <figcaption>{value.caption}</figcaption>}
        </figure>
      ) : null,
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? httpUrl(value.href) : undefined;
      return href ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        <>{children}</>
      );
    },
  },
};

export function PortableContent({ value }: { value: PortableTextBlock[] }) {
  return <PortableText value={value} components={portableComponents} />;
}
