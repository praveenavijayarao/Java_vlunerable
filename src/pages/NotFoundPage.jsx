import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';

export default function NotFoundPage() {
  return (
    <div className="notfound">
      <span className="empty__icon">
        <Icon name="radar" size={18} />
      </span>
      <p className="notfound__code">404</p>
      <h1 className="page-head__title">Page not found</h1>
      <p className="page-head__sub">This route is not part of the static dashboard snapshot.</p>
      <Link className="btn btn--primary" to="/">
        <Icon name="arrowRight" size={15} />
        Back to overview
      </Link>
    </div>
  );
}
