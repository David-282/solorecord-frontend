import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { auth, login, notFound as text } from '../strings';

export default function NotFound() {
  return (
    <AuthLayout headline={auth.headline} lead={login.lead}>
      <h1 className="auth__title">{text.title}</h1>
      <p className="auth__sub">{text.sub}</p>
      <Link className="btn btn--link" to="/">{text.goHome}</Link>
    </AuthLayout>
  );
}
