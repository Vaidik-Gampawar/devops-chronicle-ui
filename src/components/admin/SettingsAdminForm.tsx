import { useState, useEffect, useCallback } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";

interface SettingsFields {
  sessionTimeout?: number;
  postsPerPage?: number;
  commentsEnabled?: boolean;
  defaultPostStatus?: string;
  showReadingTime?: boolean;
  maxUploadSizeMB?: number;
  storageProvider?: string;
  allowedFileTypes?: string[];
  autoCompressImages?: boolean;
  analyticsEnabled?: boolean;
  trackingId?: string;
}

export default function SettingsAdminForm({ token }: { token: string }) {
  const [activeTab, setActiveTab] = useState("Security");
  const [settings, setSettings] = useState<SettingsFields>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const tabs = ["Security", "Blog", "Media", "Analytics"];

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(
        `${apiUrl}/api/settings/${activeTab.toLowerCase()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (err) {
      toast.error(`Failed to load ${activeTab} settings`);
    } finally {
      setLoading(false);
    }
  }, [activeTab, token]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleChange = <K extends keyof SettingsFields>(
    field: K,
    value: SettingsFields[K],
  ) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(
        `${apiUrl}/api/settings/${activeTab.toLowerCase()}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(settings),
        },
      );
      if (res.ok) toast.success(`${activeTab} settings saved successfully!`);
      else throw new Error("API error");
    } catch (err) {
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error("New passwords do not match!");
    }

    setSaving(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/settings/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Admin password changed securely!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast.error(data.message || "Password change failed.");
      }
    } catch (err) {
      toast.error("Network error during password change.");
    } finally {
      setSaving(false);
    }
  };

  if (loading && Object.keys(settings).length === 0) {
    return <p className="text-muted-foreground">Loading settings...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Settings</h2>
          <p className="text-sm text-muted-foreground">
            Manage your website's global configuration
          </p>
        </div>
        <button
          onClick={activeTab === "Security" ? undefined : handleSave}
          disabled={saving || activeTab === "Security"}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      <div className="flex gap-2 border-b border-border overflow-x-auto pb-px">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        {activeTab === "Security" && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium border-b border-border pb-2">
                Change Admin Password
              </h3>
              <div>
                <label
                  htmlFor="settings-field-1"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Current Password
                </label>
                <input
                  id="settings-field-1"
                  type="password"
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  className="w-full max-w-md px-4 py-2.5 rounded-lg border border-border bg-background"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-field-2"
                  className="text-sm font-medium mb-1.5 block"
                >
                  New Password
                </label>
                <input
                  id="settings-field-2"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  className="w-full max-w-md px-4 py-2.5 rounded-lg border border-border bg-background"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-field-3"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Confirm New Password
                </label>
                <input
                  id="settings-field-3"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  className="w-full max-w-md px-4 py-2.5 rounded-lg border border-border bg-background"
                />
              </div>
              <button
                onClick={handlePasswordChange}
                disabled={saving}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50"
              >
                Change Password
              </button>
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <h3 className="text-lg font-medium border-b border-border pb-2">
                Session Settings
              </h3>
              <div>
                <label
                  htmlFor="settings-field-4"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Session Timeout (hours)
                </label>
                <input
                  id="settings-field-4"
                  type="number"
                  min="1"
                  max="720"
                  value={settings.sessionTimeout || 24}
                  onChange={(e) =>
                    handleChange("sessionTimeout", parseInt(e.target.value))
                  }
                  className="w-full max-w-md px-4 py-2.5 rounded-lg border border-border bg-background"
                />
              </div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50"
              >
                Save Session Settings
              </button>
            </div>
          </div>
        )}

        {activeTab === "Blog" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="settings-field-5"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Posts Per Page
                </label>
                <input
                  id="settings-field-5"
                  type="number"
                  value={settings.postsPerPage || 10}
                  onChange={(e) =>
                    handleChange("postsPerPage", parseInt(e.target.value))
                  }
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-field-6"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Default Post Status
                </label>
                <select
                  id="settings-field-6"
                  value={settings.defaultPostStatus || "draft"}
                  onChange={(e) =>
                    handleChange("defaultPostStatus", e.target.value)
                  }
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-4 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.commentsEnabled ?? true}
                  onChange={(e) =>
                    handleChange("commentsEnabled", e.target.checked)
                  }
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium">
                  Enable Comments Globally
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showReadingTime ?? true}
                  onChange={(e) =>
                    handleChange("showReadingTime", e.target.checked)
                  }
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium">Show Reading Time</span>
              </label>
            </div>
          </div>
        )}

        {activeTab === "Media" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="settings-field-7"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Max Upload Size (MB)
                </label>
                <input
                  id="settings-field-7"
                  type="number"
                  value={settings.maxUploadSizeMB || 5}
                  onChange={(e) =>
                    handleChange("maxUploadSizeMB", parseInt(e.target.value))
                  }
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-field-8"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Storage Provider
                </label>
                <select
                  id="settings-field-8"
                  value={settings.storageProvider || "local"}
                  onChange={(e) =>
                    handleChange("storageProvider", e.target.value)
                  }
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background"
                >
                  <option value="local">Local Storage</option>
                  <option value="s3">AWS S3</option>
                  <option value="cloudinary">Cloudinary</option>
                </select>
              </div>
            </div>
            <div>
              <label
                htmlFor="settings-field-9"
                className="text-sm font-medium mb-1.5 block"
              >
                Allowed Mimetypes (comma separated)
              </label>
              <input
                id="settings-field-9"
                value={(settings.allowedFileTypes || []).join(", ")}
                onChange={(e) =>
                  handleChange(
                    "allowedFileTypes",
                    e.target.value.split(",").map((s) => s.trim()),
                  )
                }
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background"
              />
            </div>
            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoCompressImages ?? true}
                  onChange={(e) =>
                    handleChange("autoCompressImages", e.target.checked)
                  }
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium">
                  Auto-Compress Images upon Upload
                </span>
              </label>
            </div>
          </div>
        )}

        {activeTab === "Analytics" && (
          <div className="space-y-4">
            <div className="pt-2 pb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.analyticsEnabled ?? false}
                  onChange={(e) =>
                    handleChange("analyticsEnabled", e.target.checked)
                  }
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium">
                  Enable Analytics Tracking
                </span>
              </label>
            </div>
            <div>
              <label
                htmlFor="settings-field-10"
                className="text-sm font-medium mb-1.5 block"
              >
                Tracking ID (e.g. Google Analytics G-XXXX)
              </label>
              <input
                id="settings-field-10"
                disabled={!settings.analyticsEnabled}
                value={settings.trackingId || ""}
                onChange={(e) => handleChange("trackingId", e.target.value)}
                className="w-full max-w-lg px-4 py-2.5 rounded-lg border border-border bg-background disabled:opacity-50"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
