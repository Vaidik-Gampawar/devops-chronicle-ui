import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, Download, LockKeyhole, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { adminRequest } from "@/lib/admin-api";
export default function OperationsAdmin({ token }: { token: string }) {
  const previousFailure = useRef(false);
  const [notificationPermission, setNotificationPermission] = useState(() =>
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission,
  );
  async function enableAlerts() {
    if (typeof Notification === "undefined") return;
    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission !== "granted")
        toast.info(
          "Notifications are disabled. The readiness panel and local monitor log still work.",
        );
    } catch {
      toast.error("This browser could not enable notifications.");
    }
  }
  const [status, setStatus] = useState<{ database: string } | null>(null);
  const [error, setError] = useState("");
  const [checkedAt, setCheckedAt] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [exporting, setExporting] = useState(false);
  const check = useCallback(async () => {
    try {
      setStatus(await adminRequest(token, "/operations/status"));
      setError("");
      previousFailure.current = false;
    } catch (error) {
      if (
        !previousFailure.current &&
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      )
        new Notification("CommitYard needs attention", {
          icon: "/branding/commityard-icon-180.png",
          body: "The database readiness check failed. Open Operations to review the connection.",
        });
      previousFailure.current = true;
      setError(
        error instanceof Error ? error.message : "Database check failed.",
      );
    } finally {
      setCheckedAt(new Date().toLocaleTimeString());
    }
  }, [token]);
  useEffect(() => {
    check();
    const interval = setInterval(() => {
      if (
        !document.hidden ||
        (typeof Notification !== "undefined" &&
          Notification.permission === "granted")
      )
        check();
    }, 60000);
    return () => clearInterval(interval);
  }, [check]);
  async function backup() {
    if (passphrase.length < 16)
      return toast.error(
        "Use a passphrase of at least 16 characters. Keep it somewhere safe.",
      );
    setExporting(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || ""}/api/operations/backup`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ passphrase }),
        },
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Backup failed.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `commityard-${new Date().toISOString().slice(0, 10)}.dcb`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setPassphrase("");
      toast.success(
        "Encrypted backup downloaded. Keep its passphrase separately.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not download backup.",
      );
    } finally {
      setExporting(false);
    }
  }
  return (
    <div className="operations-grid">
      <section className="admin-editor">
        <div className="admin-section-heading">
          <h2>
            <Activity size={21} /> Database readiness
          </h2>
          <button className="admin-button" onClick={check}>
            <RefreshCw size={14} />
            Check now
          </button>
        </div>
        <div
          className={`health-banner ${error ? "unhealthy" : "healthy"}`}
          role="status"
        >
          {error || `MongoDB: ${status?.database || "checking…"}`}
        </div>
        <p>
          Last checked: {checkedAt || "waiting"}. This panel checks once per
          minute while it is open and visible. Connection errors appear here; no
          external monitoring subscription is used.
        </p>
        {notificationPermission !== "unsupported" && (
          <button
            type="button"
            className="admin-button"
            disabled={notificationPermission === "granted"}
            onClick={enableAlerts}
          >
            {notificationPermission === "granted"
              ? "Browser health alerts enabled"
              : "Enable browser health alerts"}
          </button>
        )}
        <p>
          Browser notifications require your permission and an open dashboard
          tab. They are not email or SMS alerts.
        </p>
        <h3>Monitor when the dashboard is closed</h3>
        <p>
          On your own computer, run the local monitoring and backup tools. They
          use your existing database and local storage.
        </p>
        <pre>npm run ops:monitor{`\n`}npm run ops:install</pre>
        <p>
          The macOS schedule checks health every 15 minutes and creates one
          encrypted backup per day while the computer is awake. Alerts are
          written to its local monitor log. On other systems, schedule{" "}
          <code>npm run ops:tick</code> with cron or Task Scheduler.
        </p>
      </section>
      <section className="admin-editor">
        <div className="admin-section-heading">
          <h2>
            <LockKeyhole size={21} /> Encrypted backup
          </h2>
        </div>
        <p>
          Export posts, topics, tags, your profile, settings, and revisions. The
          file is encrypted before download. It is not sent to another storage
          provider.
        </p>
        <label className="editor-long-field">
          Backup passphrase
          <input
            type="password"
            autoComplete="new-password"
            minLength={16}
            value={passphrase}
            onChange={(event) => setPassphrase(event.target.value)}
            placeholder="At least 16 characters"
          />
        </label>
        <p>
          Keep the passphrase separately. It is required to verify or restore
          this backup and is not saved by the website.
        </p>
        <button
          className="button button-primary"
          disabled={exporting}
          onClick={backup}
        >
          <Download size={16} />
          {exporting ? "Preparing backup…" : "Download encrypted backup"}
        </button>
        <h3>Restore safely</h3>
        <p>
          The local restore command verifies the archive first. Actual
          restoration requires an explicit flag and a separate empty database;
          it does not overwrite the live database. See{" "}
          <code>docs/operations.md</code> for the complete process.
        </p>
      </section>
    </div>
  );
}
