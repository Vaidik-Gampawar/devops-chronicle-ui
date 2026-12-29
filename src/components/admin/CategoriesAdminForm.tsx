import { useState, useEffect } from "react";
import { Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import DynamicIcon from "@/components/blog/DynamicIcon";
import { categoryIconNames } from "@/lib/category-icons";
import type { Category } from "@/lib/chronicle";
interface AdminCategory extends Category {
  _id: string;
  slug: string;
}

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export default function CategoriesAdminForm({ token }: { token: string }) {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    _id: "",
    name: "",
    slug: "",
    description: "",
    icon: "Folder",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      toast.error("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === "name" && !formData._id) {
      setFormData((prev) => ({ ...prev, name: value, slug: slugify(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug || !formData.description) {
      return toast.error("Name, slug, and description are required.");
    }

    setSubmitting(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const url = formData._id
        ? `${apiUrl}/api/categories/${formData._id}`
        : `${apiUrl}/api/categories`;
      const method = formData._id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success(formData._id ? "Category updated!" : "Category created!");
        setFormData({
          _id: "",
          name: "",
          slug: "",
          description: "",
          icon: "Folder",
        });
        fetchCategories();
      } else {
        const errData = await res.json();
        toast.error(errData.message || "Failed to save category");
      }
    } catch (err) {
      toast.error("Network error while saving category.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (cat: AdminCategory) => {
    setFormData({
      _id: cat._id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      icon: cat.icon || "Folder",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    setDeleteId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/categories/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Category deleted.");
        fetchCategories();
      } else {
        toast.error("Failed to delete category.");
      }
    } catch (err) {
      toast.error("Error connecting to server.");
    } finally {
      setIsDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Form */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-semibold">
            {formData._id ? "Edit Category" : "Create New Category"}
          </h2>
          {formData._id && (
            <button
              onClick={() =>
                setFormData({
                  _id: "",
                  name: "",
                  slug: "",
                  description: "",
                  icon: "Folder",
                })
              }
              className="text-sm text-muted-foreground hover:text-foreground hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="categories-field-1"
                className="text-sm font-medium mb-1.5 block"
              >
                Category Name
              </label>
              <input
                id="categories-field-1"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="e.g. Linux"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label
                htmlFor="categories-field-2"
                className="text-sm font-medium mb-1.5 block"
              >
                URL Slug
              </label>
              <input
                id="categories-field-2"
                type="text"
                value={formData.slug}
                onChange={(e) => handleInputChange("slug", e.target.value)}
                placeholder="e.g. linux"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="categories-field-3"
              className="text-sm font-medium mb-1.5 block"
            >
              Description
            </label>
            <textarea
              id="categories-field-3"
              rows={3}
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Brief description of what this category entails..."
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="categories-field-4"
              className="text-sm font-medium mb-1.5 block"
            >
              Lucide Icon Name
            </label>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-muted rounded-lg border border-border">
                <DynamicIcon iconName={formData.icon} className="w-5 h-5" />
              </div>
              <input
                id="categories-field-4"
                type="text"
                value={formData.icon}
                onChange={(e) => handleInputChange("icon", e.target.value)}
                placeholder="e.g. Terminal"
                className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Choose a supported icon below. Other names use the Folder icon.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="text-xs text-muted-foreground pt-1">
                Supported icons:
              </span>
              {categoryIconNames.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => handleInputChange("icon", icon)}
                  className={`px-2 py-1 text-xs rounded border transition-colors ${formData.icon === icon ? "bg-primary/20 border-primary text-primary" : "bg-muted border-border hover:bg-background"}`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : formData._id
                  ? "Update Category"
                  : "Create Category"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-5 border-b border-border flex justify-between items-center">
          <h2 className="text-lg font-semibold">Manage Categories</h2>
          <button
            onClick={fetchCategories}
            className="text-sm text-primary hover:underline"
          >
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No categories found.
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">
                    Icon
                  </th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">
                    Name
                  </th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">
                    Slug
                  </th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-5 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr
                    key={cat._id}
                    className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <DynamicIcon
                        iconName={cat.icon}
                        className="w-5 h-5 text-muted-foreground"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium">
                      {cat.name}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">
                      {cat.slug}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          aria-label={`Edit category ${cat.name}`}
                          onClick={() => handleEdit(cat)}
                          className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          aria-label={`Delete category ${cat.name}`}
                          onClick={() => handleDelete(cat._id)}
                          className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Category?"
        description="Are you sure you want to delete this category? Any posts using this category will no longer be linked to it."
      />
    </div>
  );
}
