import Icon from './Icon';

export function EmptyState({ icon = 'search', title, description, action }) {
  return (
    <div className="empty">
      <span className="empty__icon">
        <Icon name={icon} size={17} />
      </span>
      <p className="empty__title">{title}</p>
      {description ? <p className="empty__text">{description}</p> : null}
      {action}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="card" role="status">
      <span className="sr-only">Loading view</span>
      <div className="loader">
        <span className="loader__bar" />
        <span className="loader__bar" />
        <span className="loader__bar" />
      </div>
    </div>
  );
}
