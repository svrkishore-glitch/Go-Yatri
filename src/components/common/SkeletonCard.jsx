export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl p-4 md:p-5 border border-gray-100 shadow-sm animate-pulse mb-3">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-gray-200 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-3 bg-gray-200 rounded w-1/4" />
        </div>
      </div>
      <div className="flex justify-between items-center mb-4">
        <div className="space-y-2">
          <div className="h-5 bg-gray-200 rounded w-16" />
          <div className="h-3 bg-gray-200 rounded w-20" />
        </div>
        <div className="flex-1 px-4 flex flex-col items-center space-y-2">
          <div className="h-3 bg-gray-200 rounded w-12" />
          <div className="w-full h-px bg-gray-200" />
        </div>
        <div className="space-y-2 text-right items-end flex flex-col">
          <div className="h-5 bg-gray-200 rounded w-16" />
          <div className="h-3 bg-gray-200 rounded w-20" />
        </div>
      </div>
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="h-4 bg-gray-200 rounded w-1/4" />
        <div className="h-8 bg-gray-200 rounded w-24" />
      </div>
    </div>
  );
}
