import PostItem from './PostItem';

interface PostResult {
  postId: string;
  position: string | null;
  is_job: boolean;
}

interface ResultsListProps {
  results: PostResult[];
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
      />
    ))}
  </div>
);

export default ResultsList;
