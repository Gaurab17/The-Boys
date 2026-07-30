export default function Loading() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center"
      role="status"
    >
      <div className="text-center">
        <div className="mx-auto size-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-700" />
        <p className="mt-3 text-sm text-gray-600">Loading futsal sessions...</p>
      </div>
    </div>
  );
}
