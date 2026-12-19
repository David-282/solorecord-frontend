// An empty list. Pass an action (a button or link) when there is something the user can do.
export default function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      {title && <p className="empty__title">{title}</p>}
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
