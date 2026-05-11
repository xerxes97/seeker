interface PostItemProps {
  postId: string;
  position: string | null;
  onClick: (postId: string) => void;
}

const PostItem = ({ postId, position, onClick }: PostItemProps) => (
  <div
    className="post-item job"
    data-post-id={postId}
    onClick={() => onClick(postId)}
  >
    <span className="post-position">position: {position || 'N/A'}</span>
    <span className="post-status">✓ Job</span>
  </div>
);

export default PostItem;
