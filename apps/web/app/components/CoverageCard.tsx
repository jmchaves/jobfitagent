type Props = {
  coverage: number;
  covered: number;
  total: number;
};

export default function CoverageCard({ coverage, covered, total }: Props) {
  return (
    <div className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-600">Coverage</p>
        <p className="text-2xl font-semibold">{coverage}%</p>
      </div>
      <div className="text-sm text-gray-600">
        {covered} of {total} covered
      </div>
    </div>
  );
}


