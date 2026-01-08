import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "./ImageUpload";

interface News {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  permalink: string;
  featured: boolean;
  published: boolean;
  image_url: string;
}

interface NewsEditorProps {
  news: News | null;
  onClose: () => void;
}

export function NewsEditor({ news, onClose }: NewsEditorProps) {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    category: "",
    permalink: "",
    featured: false,
    published: true,
    image_url: "",
  });
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Array<{ slug: string; name: string }>>([]);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", slug: "" });

  useEffect(() => {
    fetchCategories();
    if (news) {
      setFormData({
        title: news.title,
        content: news.content,
        excerpt: news.excerpt || "",
        category: news.category || "",
        permalink: news.permalink,
        featured: news.featured,
        published: news.published,
        image_url: news.image_url || "",
      });
    }
  }, [news]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("news_categories")
        .select("slug, name")
        .order("name");
      
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const generatePermalink = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      permalink: !news ? generatePermalink(title) : prev.permalink,
    }));
  };

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      const slug = newCategory.slug || newCategory.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const { error } = await supabase
        .from("news_categories")
        .insert([{ name: newCategory.name, slug }]);

      if (error) throw error;

      toast.success("Category added successfully");
      setNewCategory({ name: "", slug: "" });
      setIsAddCategoryOpen(false);
      fetchCategories();
      setFormData((prev) => ({ ...prev, category: slug }));
    } catch (error: any) {
      toast.error("Failed to add category: " + error.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const newsData = {
        ...formData,
        author_id: user.id,
      };

      if (news) {
        const { error } = await supabase
          .from("news")
          .update(newsData)
          .eq("id", news.id);
        if (error) throw error;
        toast.success("News updated successfully");
      } else {
        const { error } = await supabase.from("news").insert([newsData]);
        if (error) throw error;
        toast.success("News created successfully");
      }

      onClose();
    } catch (error: any) {
      toast.error("Failed to save news: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="permalink">Permalink *</Label>
        <Input
          id="permalink"
          value={formData.permalink}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, permalink: e.target.value }))
          }
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="excerpt">Excerpt</Label>
        <Textarea
          id="excerpt"
          value={formData.excerpt}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, excerpt: e.target.value }))
          }
          rows={3}
          placeholder="Brief summary of the news..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Content *</Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, content: e.target.value }))
          }
          rows={12}
          required
          placeholder="Write your news content here..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <div className="flex gap-2">
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, category: value }))
              }
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-background z-50">
                {categories.map((cat) => (
                  <SelectItem key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
              <DialogTrigger asChild>
                <Button type="button" variant="outline" size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-background">
                <DialogHeader>
                  <DialogTitle>Add New Category</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-category-name">Category Name *</Label>
                    <Input
                      id="new-category-name"
                      value={newCategory.name}
                      onChange={(e) =>
                        setNewCategory((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g., Event Alumni"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-category-slug">Slug (optional)</Label>
                    <Input
                      id="new-category-slug"
                      value={newCategory.slug}
                      onChange={(e) =>
                        setNewCategory((prev) => ({ ...prev, slug: e.target.value }))
                      }
                      placeholder="Auto-generated from name"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsAddCategoryOpen(false);
                        setNewCategory({ name: "", slug: "" });
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="button" onClick={handleAddCategory}>
                      Add Category
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="space-y-2">
          <ImageUpload
            value={formData.image_url}
            onChange={(url) =>
              setFormData((prev) => ({ ...prev, image_url: url }))
            }
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Switch
            id="featured"
            checked={formData.featured}
            onCheckedChange={(checked) =>
              setFormData((prev) => ({ ...prev, featured: checked }))
            }
          />
          <Label htmlFor="featured" className="cursor-pointer">
            Featured
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <Switch
            id="published"
            checked={formData.published}
            onCheckedChange={(checked) =>
              setFormData((prev) => ({ ...prev, published: checked }))
            }
          />
          <Label htmlFor="published" className="cursor-pointer">
            Published
          </Label>
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : news ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}
