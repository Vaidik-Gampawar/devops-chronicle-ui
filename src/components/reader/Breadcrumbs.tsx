import { Link } from "react-router-dom";
export default function Breadcrumbs({
  items,
}: {
  items: { name: string; pathname: string }[];
}) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => (
          <li key={`${item.pathname}-${index}`}>
            {index < items.length - 1 ? (
              <Link to={item.pathname}>{item.name}</Link>
            ) : (
              <span aria-current="page">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
