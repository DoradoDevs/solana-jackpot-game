import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-lastoor-primary mb-4">404</h1>
          <h2 className="text-2xl font-bold mb-4">Page Not Found</h2>
          <p className="text-gray-400 mb-6">This page doesn&apos;t exist. Maybe you got sniped?</p>
          <Link
            href="/"
            className="inline-block bg-lastoor-primary text-black font-bold py-2 px-6 rounded-lg hover:bg-opacity-90"
          >
            Back to Game
          </Link>
        </div>
      </div>
    </div>
  );
}
