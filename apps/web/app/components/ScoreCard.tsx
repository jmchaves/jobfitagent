type Props = {
  coverage: number;
  covered: number;
  total: number;
};

export default function ScoreCard({ coverage, covered, total }: Props) {
  const safeCoverage = Math.max(0, Math.min(100, coverage));
  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h2 className="font-medium mb-2">Score</h2>
      <div className="flex items-center gap-3 mb-2">
        <span className="text-sm text-gray-600">Keyword coverage</span>
        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
          {coverage}%
        </span>
      </div>
      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600"
          style={{ width: `${safeCoverage}%` }}
          aria-valuenow={coverage}
          aria-valuemin={0}
          aria-valuemax={100}
          role="progressbar"
        />
      </div>
      <p className="mt-2 text-xs text-gray-600">
        {covered} of {total} keywords covered
      </p>
    </div>
  );
}


