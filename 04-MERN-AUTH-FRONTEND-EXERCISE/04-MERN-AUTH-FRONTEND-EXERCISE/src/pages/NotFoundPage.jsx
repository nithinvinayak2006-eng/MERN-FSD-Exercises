import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main>
      <h1>404 - Page not found</h1>
      <p>
        <Link to="/">Go to home</Link>
      </p>
    </main>
  );
}
