import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#07080a] text-[#eef1f6]">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link href="/" className="text-[#3dd68c]">Return to Vantage</Link>
    </div>
  );
}
