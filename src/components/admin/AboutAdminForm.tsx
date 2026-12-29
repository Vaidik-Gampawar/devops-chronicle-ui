import { compressImage } from "@/lib/image-upload";
import { useState, useEffect, useRef } from "react";
import { Plus, Trash2, Save, GripVertical, Upload } from "lucide-react";
import { toast } from "sonner";
import type { Profile } from "@/lib/chronicle";
type EditableProfile = Required<Profile>;

export default function AboutAdminForm({ token }: { token: string }) {
  const [profile, setProfile] = useState<EditableProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/about`);
      const data = await res.json();
      setProfile({
        ...data,
        socials: data.socials || {},
        skills: data.skills || [],
        journey: data.journey || [],
      });
    } catch (err) {
      toast.error("Failed to load profile data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/about`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        toast.success("Profile updated successfully!");
      } else {
        const errorData = await res.json();
        toast.error(`Update failed: ${errorData.message}`);
      }
    } catch (err) {
      toast.error("Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();

    const apiUrl = import.meta.env.VITE_API_URL || "";
    try {
      formData.append("profileImage", await compressImage(file));
      const res = await fetch(`${apiUrl}/api/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setProfile({ ...profile, profileImage: data.imageUrl });
        toast.success("Image uploaded successfully!");
      } else {
        const errorData = await res.json();
        toast.error(`Upload failed: ${errorData.message}`);
      }
    } catch (err) {
      toast.error("An error occurred during upload.");
    } finally {
      setUploadingImage(false);
      // Reset input so the same file can be selected again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (loading)
    return <p className="text-muted-foreground">Loading profile...</p>;
  if (!profile)
    return <p className="text-destructive">Failed to load editor</p>;

  // Helpers
  const handleChange = (field: "name" | "role" | "bio", value: string) => {
    setProfile({ ...profile, [field]: value });
  };
  const handleSocialChange = (
    field: keyof EditableProfile["socials"],
    value: string,
  ) => {
    setProfile({ ...profile, socials: { ...profile.socials, [field]: value } });
  };

  // Skill Handlers
  const addSkill = () =>
    setProfile({
      ...profile,
      skills: [...profile.skills, { name: "", percentage: 50 }],
    });
  const updateSkill = <K extends keyof EditableProfile["skills"][number]>(
    index: number,
    field: K,
    value: EditableProfile["skills"][number][K],
  ) => {
    const newSkills = [...profile.skills];
    newSkills[index] = { ...newSkills[index], [field]: value };
    setProfile({ ...profile, skills: newSkills });
  };
  const removeSkill = (index: number) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter((_, i) => i !== index),
    });
  };

  // Journey Handlers
  const addJourney = () =>
    setProfile({
      ...profile,
      journey: [{ date: "", title: "", description: "" }, ...profile.journey],
    });
  const updateJourney = (index: number, field: string, value: string) => {
    const newJourney = [...profile.journey];
    newJourney[index] = { ...newJourney[index], [field]: value };
    setProfile({ ...profile, journey: newJourney });
  };
  const removeJourney = (index: number) => {
    setProfile({
      ...profile,
      journey: profile.journey.filter((_, i) => i !== index),
    });
  };
  const moveJourney = (index: number, dir: number) => {
    if (index + dir < 0 || index + dir >= profile.journey.length) return;
    const items = [...profile.journey];
    const temp = items[index];
    items[index] = items[index + dir];
    items[index + dir] = temp;
    setProfile({ ...profile, journey: items });
  };

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">About Me Content</h2>
          <p className="text-sm text-muted-foreground">
            Manage your public profile section dynamically.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Basic Info */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold mb-5">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="about-field-1"
              className="text-sm font-medium mb-1.5 block"
            >
              Name
            </label>
            <input
              id="about-field-1"
              value={profile.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background"
            />
          </div>
          <div>
            <label
              htmlFor="about-field-2"
              className="text-sm font-medium mb-1.5 block"
            >
              Role / Title
            </label>
            <input
              id="about-field-2"
              value={profile.role}
              onChange={(e) => handleChange("role", e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="about-field-3"
              className="text-sm font-medium mb-1.5 block"
            >
              Bio (Long text)
            </label>
            <textarea
              id="about-field-3"
              rows={4}
              value={profile.bio}
              onChange={(e) => handleChange("bio", e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background resize-y"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="profile-image-upload"
              className="text-sm font-medium mb-1.5 block"
            >
              Profile Image
            </label>
            <div className="flex items-center gap-4">
              {profile.profileImage && (
                <img
                  src={profile.profileImage}
                  alt={profile.name || "Profile"}
                  className="h-16 w-16 rounded-lg object-cover border border-border"
                />
              )}
              <div className="flex-1">
                <input
                  id="profile-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  ref={fileInputRef}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" />
                  {uploadingImage
                    ? "Uploading..."
                    : profile.profileImage
                      ? "Change Image"
                      : "Upload Image"}
                </button>
                <p className="text-xs text-muted-foreground mt-2">
                  Image will be uploaded immediately. Don't forget to save
                  changes when you're done!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold mb-5">Social Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(["github", "twitter", "linkedin", "email"] as const).map(
            (network) => (
              <div key={network}>
                <label
                  htmlFor={`about-social-${network}`}
                  className="text-sm font-medium mb-1.5 block capitalize"
                >
                  {network}
                </label>
                <input
                  id={`about-social-${network}`}
                  value={profile.socials[network] || ""}
                  onChange={(e) => handleSocialChange(network, e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background placeholder:text-muted-foreground/50"
                  placeholder={`Your ${network} link`}
                />
              </div>
            ),
          )}
        </div>
      </div>

      {/* Skills */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold">Skills</h3>
          <button
            onClick={addSkill}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-muted"
          >
            <Plus className="h-4 w-4" /> Add Skill
          </button>
        </div>
        <div className="space-y-3">
          {profile.skills.map((skill, i) => (
            <div key={i} className="flex items-center gap-3">
              <input
                placeholder="Skill Name (e.g. Linux)"
                aria-label={`Skill name ${i + 1}`}
                value={skill.name}
                onChange={(e) => updateSkill(i, "name", e.target.value)}
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-background"
              />
              <input
                type="number"
                min="0"
                max="100"
                placeholder="%"
                aria-label={`Skill proficiency percentage ${i + 1}`}
                value={skill.percentage}
                onChange={(e) =>
                  updateSkill(i, "percentage", parseInt(e.target.value) || 0)
                }
                className="w-24 px-4 py-2 rounded-lg border border-border bg-background"
              />
              <button
                aria-label={`Remove skill ${i + 1}`}
                onClick={() => removeSkill(i)}
                className="p-2 text-destructive hover:bg-destructive/10 rounded-lg"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {profile.skills.length === 0 && (
            <p className="text-sm text-muted-foreground italic">
              No skills added yet.
            </p>
          )}
        </div>
      </div>

      {/* Journey Timeline */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold">Journey Timeline</h3>
          <button
            onClick={addJourney}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-muted"
          >
            <Plus className="h-4 w-4" /> Add Timeline Entry
          </button>
        </div>
        <div className="space-y-4">
          {profile.journey.map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-4 p-4 border border-border rounded-lg bg-background relative group"
            >
              <div className="flex flex-col gap-1 pt-1 opacity-50 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  aria-label={`Move timeline entry up ${i + 1}`}
                  onClick={() => moveJourney(i, -1)}
                  disabled={i === 0}
                  className="hover:text-primary disabled:opacity-30"
                >
                  <GripVertical className="h-4 w-4 rotate-90" />
                </button>
                <button
                  aria-label={`Move timeline entry down ${i + 1}`}
                  onClick={() => moveJourney(i, 1)}
                  disabled={i === profile.journey.length - 1}
                  className="hover:text-primary disabled:opacity-30"
                >
                  <GripVertical className="h-4 w-4 rotate-90" />
                </button>
              </div>
              <div className="flex-1 space-y-3">
                <div className="flex gap-3">
                  <input
                    placeholder="Date Label (e.g. Feb 2026)"
                    aria-label={`Timeline date ${i + 1}`}
                    value={item.date}
                    onChange={(e) => updateJourney(i, "date", e.target.value)}
                    className="w-1/3 px-3 py-2 rounded-md border border-border bg-muted/50"
                  />
                  <input
                    placeholder="Title"
                    aria-label={`Timeline title ${i + 1}`}
                    value={item.title}
                    onChange={(e) => updateJourney(i, "title", e.target.value)}
                    className="w-2/3 px-3 py-2 rounded-md border border-border bg-muted/50"
                  />
                </div>
                <textarea
                  placeholder="Description..."
                  aria-label={`Timeline description ${i + 1}`}
                  value={item.description}
                  onChange={(e) =>
                    updateJourney(i, "description", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-md border border-border bg-muted/50 resize-y"
                  rows={2}
                />
              </div>
              <button
                aria-label={`Remove timeline entry ${i + 1}`}
                onClick={() => removeJourney(i)}
                className="p-2 text-destructive hover:bg-destructive/10 rounded-lg absolute top-3 right-3 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {profile.journey.length === 0 && (
            <p className="text-sm text-muted-foreground italic">
              No timeline entries added yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
