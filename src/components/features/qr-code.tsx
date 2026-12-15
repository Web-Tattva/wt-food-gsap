import QRCode from "qrcode";

/**
 * QR code rendered to inline SVG at BUILD time (server component): no QR library ships
 * to the browser. Always black on white, because that is what phone cameras read best.
 */
export async function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const svg = await QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  return <div role="img" aria-label={label} className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}
