import { useState, useEffect, useRef } from "react";
import { Plus, Edit, Trash2, Image, ChevronDown, Bold, Italic, Code, List, Link as LinkIcon, Eye, Network } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

// Basic slugify helper
function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export default function PostsAdminForm({ token, hideForm = false }: { token: string, hideForm?: boolean }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [dynamicCategories, setDynamicCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    _id: "",
    title: "",
    slug: "",
    categories: [] as string[],
    tags: [] as string[],
    content: "",
    featuredImage: "",
    status: "draft"
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchPosts();
    fetchCategories();
    fetchTags();
  }, []);

  const [predefinedTags, setPredefinedTags] = useState<any[]>([]);
  const [tagInput, setTagInput] = useState("");

  const fetchTags = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/tags`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPredefinedTags(data);
      }
    } catch (err) {
      console.error("Failed to load tags");
    }
  };

  const fetchCategories = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/categories`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDynamicCategories(data);
      }
    } catch (err) {
      console.error("Failed to load generic categories map.");
    }
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/posts`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === "title" && !formData._id) {
      // Auto-generate slug for new posts
      setFormData(prev => ({ ...prev, title: value, slug: slugify(value) }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const toggleCategory = (categoryName: string) => {
    setFormData(prev => {
      const categories = [...prev.categories];
      if (categories.includes(categoryName)) {
        return { ...prev, categories: categories.filter(c => c !== categoryName) };
      } else {
        return { ...prev, categories: [...categories, categoryName] };
      }
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const formPayload = new FormData();
    formPayload.append("profileImage", file); // Reusing upload route which expects 'profileImage' field

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/upload`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formPayload
      });

      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, featuredImage: data.imageUrl }));
        toast.success("Image uploaded!");
      } else {
        toast.error("Upload failed.");
      }
    } catch (err) {
      toast.error("An error occurred during upload.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent, status: "draft" | "published") => {
    e.preventDefault();
    if (!formData.title || !formData.content || formData.categories.length === 0) {
      return toast.error("Title, at least one category, and content are required.");
    }

    setSubmitting(true);
    
    const payload = {
      title: formData.title,
      slug: formData.slug || slugify(formData.title),
      categories: formData.categories,
      tags: formData.tags,
      content: formData.content,
      featuredImage: formData.featuredImage,
      status: status
    };

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const url = formData._id 
        ? `${apiUrl}/api/posts/${formData._id}` 
        : `${apiUrl}/api/posts`;
      const method = formData._id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        toast.success(formData._id ? "Post updated!" : "Post created!");
        setFormData({ _id: "", title: "", slug: "", categories: [], tags: [], content: "", featuredImage: "", status: "draft" });
        fetchPosts();
      } else {
        const errData = await res.json();
        toast.error(errData.message || "Failed to save post");
      }
    } catch (err) {
      toast.error("Network error saving post.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (post: any) => {
    setFormData({
      _id: post._id,
      title: post.title,
      slug: post.slug,
      categories: post.categories || [post.category].filter(Boolean) || [],
      tags: post.tags || [],
      content: post.content,
      featuredImage: post.featuredImage || "",
      status: post.status
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    setDeleteId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiUrl}/api/posts/${deleteId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success("Post deleted.");
        fetchPosts();
      } else {
        toast.error("Failed to delete post.");
      }
    } catch (err) {
      toast.error("Error connecting to server.");
    } finally {
      setIsDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  // The component receives dynamicCategories from API above, so don't need a static array.

  return (
    <div className="space-y-8">
      {/* Create / Edit Post Form */}
      {(!hideForm || formData._id) && (
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-semibold">{formData._id ? "Edit Post" : "Create New Post"}</h2>
          {formData._id && (
            <button 
              onClick={() => setFormData({ _id: "", title: "", slug: "", categories: [], tags: [], content: "", featuredImage: "", status: "draft" })}
              className="text-sm text-muted-foreground hover:text-foreground hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>
        
        <form className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter post title..."
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">URL Slug</label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => handleInputChange("slug", e.target.value)}
                placeholder="enter-post-title"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-2 block">Categories (Select one or more)</label>
              <div className="flex flex-wrap gap-2">
                {dynamicCategories.map(cat => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => toggleCategory(cat.name)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                      formData.categories.includes(cat.name)
                        ? "bg-primary/20 border-primary text-primary"
                        : "bg-background border-border text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
                {dynamicCategories.length === 0 && (
                  <p className="text-sm text-muted-foreground">No categories available. Please create them in the Categories tab.</p>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-2 block">Tags</label>
              
              {/* Current Tags Chips */}
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.tags.map(tag => (
                  <span 
                    key={tag} 
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20 text-xs font-medium"
                  >
                    {tag}
                    <button 
                      type="button" 
                      onClick={() => setFormData(p => ({ ...p, tags: p.tags.filter(t => t !== tag) }))}
                      className="hover:text-primary/70"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {formData.tags.length === 0 && <span className="text-xs text-muted-foreground italic">No tags added</span>}
              </div>

              {/* Tag Selection / Addition */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
                          setFormData(p => ({ ...p, tags: [...p.tags, tagInput.trim()] }));
                          setTagInput("");
                        }
                      }
                    }}
                    placeholder="Type a tag and press Enter..."
                    className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
                        setFormData(p => ({ ...p, tags: [...p.tags, tagInput.trim()] }));
                        setTagInput("");
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-muted border border-border text-sm hover:bg-muted/80 transition-colors"
                  >
                    Add
                  </button>
                </div>

                {/* Predefined Tags Suggestions */}
                {predefinedTags.length > 0 && (
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-2">Suggestions</p>
                    <div className="flex flex-wrap gap-1.5">
                      {predefinedTags
                        .filter(tag => !formData.tags.includes(tag.name))
                        .map(tag => (
                          <button
                            key={tag._id}
                            type="button"
                            onClick={() => setFormData(p => ({ ...p, tags: [...p.tags, tag.name] }))}
                            className="px-2 py-1 rounded-md border border-border text-[11px] hover:border-primary/50 hover:bg-primary/5 transition-all"
                          >
                            + {tag.name}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Rich text editor area */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">Content (Markdown supported)</label>
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-1 px-3 py-2 border-b border-border bg-muted">
                {[Bold, Italic, Code, List, LinkIcon, Image, Network].map((Icon, i) => (
                  <button key={i} type="button" className="p-1.5 rounded hover:bg-background transition-colors text-muted-foreground hover:text-foreground">
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
              <textarea
                rows={10}
                value={formData.content}
                onChange={(e) => handleInputChange("content", e.target.value)}
                placeholder="Write your post content here using markdown..."
                className="w-full px-4 py-3 bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none resize-y min-h-[200px]"
              />
            </div>
          </div>

          {/* Image upload */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">Featured Image</label>
            {formData.featuredImage ? (
              <div className="relative inline-block">
                <img src={formData.featuredImage} alt="Featured preview" className="h-32 rounded-lg border border-border object-cover" />
                <button 
                  type="button" 
                  onClick={() => setFormData(p => ({ ...p, featuredImage: "" }))}
                  className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground p-1 rounded-full hover:bg-destructive/90"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
              >
                <Image className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">{uploadingImage ? "Uploading..." : "Click to upload featured image"}</p>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button"
              disabled={submitting}
              onClick={(e) => handleSubmit(e, "published")}
              className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {submitting ? "Saving..." : formData._id ? "Update & Publish" : "Publish Post"}
            </button>
            <button 
              type="button"
              disabled={submitting}
              onClick={(e) => handleSubmit(e, "draft")}
              className="px-5 py-2.5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
            >
              Save Draft
            </button>
          </div>
        </form>
      </div>
      )}

      {/* Posts Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-5 border-b border-border flex justify-between items-center">
          <h2 className="text-lg font-semibold">Manage Posts</h2>
          <button 
             onClick={fetchPosts}
             className="text-sm text-primary hover:underline"
          >
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
             <div className="p-8 text-center text-muted-foreground">Loading posts...</div>
          ) : posts.length === 0 ? (
             <div className="p-8 text-center text-muted-foreground">No posts found. Create one above!</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Views</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post._id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium">
                      <div className="truncate max-w-[200px] sm:max-w-xs md:max-w-md" title={post.title}>{post.title}</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {post.categories && post.categories.map((cat: string) => (
                          <span key={cat} className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded border border-border">
                            {cat}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        post.status === "published"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {post.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{post.views || 0}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                          <Eye className="h-4 w-4" />
                        </a>
                        <button onClick={() => handleEdit(post)} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(post._id)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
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
        title="Delete Blog Post?"
        description="Are you sure you want to delete this post? This action cannot be undone and the content will be permanently removed."
      />
    </div>
  );
}
