export function NewBadge({ count }: { count: number }) {
  if (count <= 0) {
    return null;
  }

  return (
    <span className="card" style={{ display: 'inline-block', padding: '6px 10px' }}>
      {count} new
    </span>
  );
}
