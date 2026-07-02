'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-4">Something went wrong!</h2>
          <p className="text-gray-400 mb-6">{error.message || 'Failed to load game data'}</p>
          <button
            onClick={() => reset()}
            className="bg-lastoor-primary text-black font-bold py-2 px-6 rounded-lg hover:bg-opacity-90"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
