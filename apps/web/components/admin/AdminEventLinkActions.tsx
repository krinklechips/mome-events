export function AdminEventLinkActions({
  eventLink,
  onCopy
}: {
  eventLink: string;
  onCopy: () => Promise<void>;
}) {
  return (
    <div className="row admin-event-link-actions">
      <button className="button neutral" onClick={onCopy} type="button">
        Copy Event Link
      </button>
      <a className="button secondary" href={eventLink} rel="noopener noreferrer" target="_blank">
        Open Event Page
      </a>
    </div>
  );
}
