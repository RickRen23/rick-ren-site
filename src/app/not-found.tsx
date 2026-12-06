import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found shell">
      <div>
        <p className="not-found-code">404</p>
        <h1>This path leads into the fog.</h1>
        <p>
          The page you were looking for is not here. It may have moved, or it may never have
          existed. Either way, there is still light back at the beginning.
        </p>
        <Link href="/" className="button">
          Return to the light
        </Link>
      </div>
    </div>
  );
}
