import Link from "next/link";

export function BrandMark() {
  return (
    <Link href="/" className="brand" aria-label="Aperture home">
      <svg width="30" height="32" viewBox="112 84 288 318" fill="none" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d="M119 394L231 127C240 105 249 91 256 91C263 91 272 105 281 127L393 394H335L305 318H207L177 394H119ZM226 267H286L256 190L226 267Z" />
        <circle cx="256" cy="252" r="13" fill="var(--mint)" />
      </svg>
      Aperture
    </Link>
  );
}
