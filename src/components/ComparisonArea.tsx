import { useFontStore } from '@/store/useFontStore';
import StrategyCard from './StrategyCard';

export default function ComparisonArea() {
  const { selectedStrategies } = useFontStore();

  const gridCols =
    selectedStrategies.length <= 2
      ? 'grid-cols-1 md:grid-cols-2'
      : selectedStrategies.length === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4';

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {selectedStrategies.map((strategy) => (
        <StrategyCard key={strategy} strategy={strategy} />
      ))}
    </div>
  );
}
