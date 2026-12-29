import { useQuery } from "@tanstack/react-query";
import { adminRequest } from "@/lib/admin-api";
interface Row {
  title: string;
  slug: string;
  yes: number;
  no: number;
}
export default function FeedbackSummary({ token }: { token: string }) {
  const query = useQuery({
    queryKey: ["admin", "feedback", token],
    queryFn: () => adminRequest<Row[]>(token, "/feedback"),
    retry: false,
  });
  return (
    <section className="admin-editor feedback-summary">
      <div className="admin-section-heading">
        <div>
          <span className="eyebrow">FROM YOUR READERS</span>
          <h2>Article feedback</h2>
        </div>
        <button
          className="admin-button"
          disabled={query.isFetching}
          onClick={() => query.refetch()}
        >
          Refresh feedback
        </button>
      </div>
      <p>
        Up to 100 recently rated articles. Answers expire after one year. These
        are browser responses, not verified unique people.
      </p>
      {query.isPending ? (
        <p role="status">Loading feedback…</p>
      ) : query.isError ? (
        <p role="alert">{query.error.message}</p>
      ) : !query.data?.length ? (
        <p>
          No responses yet. Readers can leave feedback at the end of an article.
        </p>
      ) : (
        <div className="admin-table-scroll">
          <table>
            <thead>
              <tr>
                <th>Article</th>
                <th>Helpful</th>
                <th>Not yet</th>
              </tr>
            </thead>
            <tbody>
              {query.data.map((row, i) => (
                <tr key={row.slug || i}>
                  <td>{row.title}</td>
                  <td>{row.yes}</td>
                  <td>{row.no}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
