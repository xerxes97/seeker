import PostItem from './PostItem';
import type { JobExtractionResult } from '../interfaces';

interface ResultsListProps {
  results: JobExtractionResult[];
  onSelect: (postId: string) => void;
}

const ResultsList = ({ results, onSelect }: ResultsListProps) => (
  <div id="results">
    {results.map((r) => (
      <PostItem
        key={r.postId}
        postId={r.postId}
        position={r.position}
        onClick={onSelect}
        score={r.score}
      />
    ))}
  </div>
);

export default ResultsList;
