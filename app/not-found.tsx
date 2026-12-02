import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty" style={{ paddingTop: 80 }}>
      <b>There’s no page at this address.</b>
      <Link href="/">Back to the designs</Link>.
    </div>
  );
}
