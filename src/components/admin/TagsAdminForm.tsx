import { useState, useEffect } from "react";
import { Plus, Trash2, Tag as TagIcon, Hash } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

export default function TagsAdminForm({ token }: { token: string }) {
  const [tags, setTags] = useState<{ _id: string; name: string }[]>([]);
  const [tagName, setTagName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/tags`);
      if (res.ok) {
        const data = await res.json();
        setTags(data);
      }
    } catch (err) {
      toast.error("Failed to load tags");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName.trim()) return toast.info("Please enter a tag name");

    setSubmitting(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/tags`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: tagName.trim() }),
      });

      if (res.ok) {
        toast.success("Tag created!");
        setTagName("");
        fetchTags();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to create tag");
      }
    } catch (err) {
      toast.error("Error connecting to server");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/tags/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        toast.success("Tag deleted");
        fetchTags();
      } else {
        toast.error("Failed to delete tag");
      }
    } catch (err) {
      toast.error("Error connecting to server");
    } finally {
      setIsDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Create Tag Form */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
          <TagIcon className="h-5 w-5 text-primary" />
          Create Predefined Tag
        </h2>

        <form onSubmit={handleSubmit} className="flex gap-3">
          <div className="flex-1">
            <label htmlFor="new-tag-name" className="sr-only">
              Tag name
            </label>
            <input
              id="new-tag-name"
              type="text"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="Enter tag name (e.g. Docker, AWS, React)..."
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
              "Adding..."
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add Tag
              </>
            )}
          </button>
        </form>
        <p className="mt-3 text-xs text-muted-foreground">
          Predefined tags will appear as suggestions when you write blog posts.
        </p>
      </div>

      {/* Tags List */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-5 border-b border-border flex justify-between items-center">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Hash className="h-5 w-5 text-primary" />
            Manage Predefined Tags
          </h2>
          <button
            onClick={fetchTags}
            className="text-sm text-primary hover:underline"
          >
            Refresh
          </button>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading tags...
            </div>
          ) : tags.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No predefined tags found. Add one above!
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <div
                  key={tag._id}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted border border-border group"
                >
                  <span className="text-sm font-medium">{tag.name}</span>
                  <button
                    onClick={() => handleDelete(tag._id)}
                    className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label={`Delete tag ${tag.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Predefined Tag?"
        description="Are you sure you want to delete this tag? Matches on existing posts will remain, but the tag will no longer be suggested."
      />
    </div>
  );
}
