export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center px-6">

      <h1 className="text-5xl font-bold mb-6 text-center">
        AI Meeting Notes
      </h1>

      <p className="text-lg text-gray-300 text-center max-w-xl mb-8">
        Upload your meeting audio and let AI automatically create transcripts,
        summaries and action items.
      </p>

      <div className="flex gap-4">

        <a
          href="/upload"
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold"
        >
          Upload Meeting
        </a>

        <a
          href="/dashboard"
          className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-xl font-semibold"
        >
          Dashboard
        </a>

      </div>

      <div className="mt-16 text-gray-400 text-sm">
        Built with Next.js by Christoph Bartels
      </div>

    </main>
  );
}