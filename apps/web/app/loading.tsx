export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-lastoor-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-400">Loading LASTOOR...</p>
        </div>
      </div>
    </div>
  );
}
