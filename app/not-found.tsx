import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center">
        <h1
          className="text-9xl font-extrabold mb-4 bg-clip-text text-transparent"
          style={{
            background: "linear-gradient(135deg, #C8A255, #E4C88A, #C8A255)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          404
        </h1>

        <h2 className="text-2xl font-bold text-slate-900 mb-3">
          Page Not Found
        </h2>

        <p className="text-slate-500 mb-8 max-w-sm mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <Link
          href="/"
          className="inline-flex items-center justify-center px-8 py-3 bg-amber-500 text-white font-medium rounded-full hover:bg-amber-600 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
