import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, LogOut, Save, Loader2 } from "lucide-react";

interface Bounty {
  id: number;
  title: string;
  prize: string;
  split: string;
  deadline: string;
  description: string;
  imageUrl: string;
  color: string;
  sortOrder: number;
}

interface Announcement {
  id: number;
  text: string;
  color: string;
  sortOrder: number;
}

function LoginForm({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("POST", "/api/admin/login", { password });
      if (res.ok) {
        onLogin();
      } else {
        setError("Invalid password");
      }
    } catch {
      setError("Invalid password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#09010f" }}>
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-xl border" style={{ background: "rgba(15,5,28,0.6)", borderColor: "rgba(168,85,247,0.15)" }}>
        <h1 className="text-2xl font-bold mb-6 text-center" style={{ color: "rgba(240,171,252,0.9)" }} data-testid="text-admin-title">
          Admin Panel
        </h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter admin password"
          className="w-full p-3 rounded-lg border text-sm outline-none mb-4"
          style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(168,85,247,0.15)", color: "rgba(240,171,252,0.9)" }}
          data-testid="input-admin-password"
        />
        {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
        <Button type="submit" disabled={loading} className="w-full" data-testid="button-admin-login">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Login"}
        </Button>
      </form>
    </div>
  );
}

function BountyForm({ bounty, onSave, onCancel }: { bounty?: Bounty; onSave: (data: any) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    title: bounty?.title ?? "",
    prize: bounty?.prize ?? "",
    split: bounty?.split ?? "",
    deadline: bounty?.deadline ?? "",
    description: bounty?.description ?? "",
    imageUrl: bounty?.imageUrl ?? "",
    color: bounty?.color ?? "#d946ef",
    sortOrder: bounty?.sortOrder ?? 0,
  });

  const field = (key: string, label: string, type = "text") => (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: "rgba(196,181,253,0.5)" }}>{label}</label>
      {key === "description" ? (
        <textarea
          value={(form as any)[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="w-full p-2.5 rounded-lg border text-sm outline-none resize-none h-28"
          style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(168,85,247,0.15)", color: "rgba(240,171,252,0.9)" }}
          data-testid={`input-bounty-${key}`}
        />
      ) : (
        <input
          type={type}
          value={(form as any)[key]}
          onChange={(e) => setForm({ ...form, [key]: type === "number" ? parseInt(e.target.value) || 0 : e.target.value })}
          className="w-full p-2.5 rounded-lg border text-sm outline-none"
          style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(168,85,247,0.15)", color: "rgba(240,171,252,0.9)" }}
          data-testid={`input-bounty-${key}`}
        />
      )}
    </div>
  );

  return (
    <div className="space-y-3 p-5 rounded-xl border mb-4" style={{ background: "rgba(15,5,28,0.4)", borderColor: "rgba(168,85,247,0.12)" }}>
      <div className="grid grid-cols-2 gap-3">
        {field("title", "Title")}
        {field("prize", "Prize (e.g. 1,000 $ME)")}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {field("split", "Split (e.g. 1st: 750 | 2nd: 250)")}
        {field("deadline", "Deadline")}
      </div>
      {field("description", "Full Description")}
      <div className="grid grid-cols-3 gap-3">
        {field("imageUrl", "Image URL")}
        {field("color", "Color (hex)", "text")}
        {field("sortOrder", "Sort Order", "number")}
      </div>
      <div className="flex gap-2 pt-2">
        <Button onClick={() => onSave(form)} size="sm" data-testid="button-save-bounty">
          <Save className="w-3.5 h-3.5 mr-1.5" />
          Save
        </Button>
        <Button onClick={onCancel} variant="ghost" size="sm" data-testid="button-cancel-bounty">Cancel</Button>
      </div>
    </div>
  );
}

function AnnouncementForm({ announcement, onSave, onCancel }: { announcement?: Announcement; onSave: (data: any) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    text: announcement?.text ?? "",
    color: announcement?.color ?? "#d946ef",
    sortOrder: announcement?.sortOrder ?? 0,
  });

  return (
    <div className="space-y-3 p-5 rounded-xl border mb-4" style={{ background: "rgba(15,5,28,0.4)", borderColor: "rgba(168,85,247,0.12)" }}>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: "rgba(196,181,253,0.5)" }}>Announcement Text</label>
        <textarea
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          className="w-full p-2.5 rounded-lg border text-sm outline-none resize-none h-20"
          style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(168,85,247,0.15)", color: "rgba(240,171,252,0.9)" }}
          data-testid="input-announcement-text"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "rgba(196,181,253,0.5)" }}>Color (hex)</label>
          <input
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full p-2.5 rounded-lg border text-sm outline-none"
            style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(168,85,247,0.15)", color: "rgba(240,171,252,0.9)" }}
            data-testid="input-announcement-color"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "rgba(196,181,253,0.5)" }}>Sort Order</label>
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })}
            className="w-full p-2.5 rounded-lg border text-sm outline-none"
            style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(168,85,247,0.15)", color: "rgba(240,171,252,0.9)" }}
            data-testid="input-announcement-sort"
          />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button onClick={() => onSave(form)} size="sm" data-testid="button-save-announcement">
          <Save className="w-3.5 h-3.5 mr-1.5" />
          Save
        </Button>
        <Button onClick={onCancel} variant="ghost" size="sm" data-testid="button-cancel-announcement">Cancel</Button>
      </div>
    </div>
  );
}

function MePaidEditor() {
  const { toast } = useToast();
  const { data } = useQuery<{ amount: number | null }>({ queryKey: ["/api/me-paid"] });
  const [value, setValue] = useState("");

  useEffect(() => {
    if (data?.amount != null) setValue(data.amount.toString());
  }, [data]);

  const save = async () => {
    try {
      await apiRequest("PUT", "/api/admin/config/me_paid", { value });
      queryClient.invalidateQueries({ queryKey: ["/api/me-paid"] });
      toast({ title: "Saved", description: `$ME Paid updated to ${value}` });
    } catch {
      toast({ title: "Error", description: "Failed to save", variant: "destructive" });
    }
  };

  return (
    <div className="flex items-end gap-3 p-4 rounded-xl border mb-6" style={{ background: "rgba(15,5,28,0.4)", borderColor: "rgba(168,85,247,0.12)" }}>
      <div className="flex-1">
        <label className="block text-xs font-medium mb-1" style={{ color: "rgba(196,181,253,0.5)" }}>$ME Paid (total distributed)</label>
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full p-2.5 rounded-lg border text-sm outline-none"
          style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(168,85,247,0.15)", color: "rgba(240,171,252,0.9)" }}
          data-testid="input-me-paid"
        />
      </div>
      <Button onClick={save} size="sm" data-testid="button-save-me-paid">
        <Save className="w-3.5 h-3.5 mr-1.5" />
        Save
      </Button>
    </div>
  );
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [addingBounty, setAddingBounty] = useState(false);
  const [editingBounty, setEditingBounty] = useState<number | null>(null);
  const [addingAnnouncement, setAddingAnnouncement] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/admin/check")
      .then((r) => r.json())
      .then((d) => { setAuthenticated(d.authenticated); setChecking(false); })
      .catch(() => setChecking(false));
  }, []);

  const { data: bountiesData } = useQuery<Bounty[]>({ queryKey: ["/api/bounties"], enabled: authenticated });
  const { data: announcementsData } = useQuery<Announcement[]>({ queryKey: ["/api/announcements"], enabled: authenticated });

  const deleteBountyMut = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/bounties/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/bounties"] }); toast({ title: "Bounty deleted" }); },
  });

  const deleteAnnouncementMut = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/announcements/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/announcements"] }); toast({ title: "Announcement deleted" }); },
  });

  const saveBounty = useCallback(async (data: any, id?: number) => {
    try {
      if (id) {
        await apiRequest("PUT", `/api/admin/bounties/${id}`, data);
      } else {
        await apiRequest("POST", "/api/admin/bounties", data);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      setAddingBounty(false);
      setEditingBounty(null);
      toast({ title: id ? "Bounty updated" : "Bounty created" });
    } catch {
      toast({ title: "Error", description: "Failed to save bounty", variant: "destructive" });
    }
  }, [toast]);

  const saveAnnouncement = useCallback(async (data: any, id?: number) => {
    try {
      if (id) {
        await apiRequest("PUT", `/api/admin/announcements/${id}`, data);
      } else {
        await apiRequest("POST", "/api/admin/announcements", data);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      setAddingAnnouncement(false);
      setEditingAnnouncement(null);
      toast({ title: id ? "Announcement updated" : "Announcement created" });
    } catch {
      toast({ title: "Error", description: "Failed to save announcement", variant: "destructive" });
    }
  }, [toast]);

  const logout = async () => {
    await apiRequest("POST", "/api/admin/logout");
    setAuthenticated(false);
  };

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center" style={{ background: "#09010f" }}>
      <Loader2 className="w-6 h-6 animate-spin" style={{ color: "#d946ef" }} />
    </div>;
  }

  if (!authenticated) {
    return <LoginForm onLogin={() => setAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen" style={{ background: "#09010f" }}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold" style={{ color: "rgba(240,171,252,0.9)" }} data-testid="text-admin-dashboard">
            Magic Lab Admin
          </h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => window.location.href = "/"} data-testid="button-view-site">
              View Site
            </Button>
            <Button variant="ghost" size="sm" onClick={logout} data-testid="button-logout">
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Logout
            </Button>
          </div>
        </div>

        <section className="mb-10">
          <h2 className="text-lg font-bold mb-4" style={{ color: "rgba(240,171,252,0.85)" }}>Site Settings</h2>
          <MePaidEditor />
        </section>

        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold" style={{ color: "rgba(240,171,252,0.85)" }}>
              Bounties ({bountiesData?.length ?? 0})
            </h2>
            <Button size="sm" onClick={() => setAddingBounty(true)} disabled={addingBounty} data-testid="button-add-bounty">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Bounty
            </Button>
          </div>

          {addingBounty && (
            <BountyForm onSave={(data) => saveBounty(data)} onCancel={() => setAddingBounty(false)} />
          )}

          <div className="space-y-3">
            {bountiesData?.map((bounty) => (
              <div key={bounty.id}>
                {editingBounty === bounty.id ? (
                  <BountyForm bounty={bounty} onSave={(data) => saveBounty(data, bounty.id)} onCancel={() => setEditingBounty(null)} />
                ) : (
                  <div
                    className="flex items-center gap-4 p-4 rounded-xl border"
                    style={{ background: "rgba(15,5,28,0.3)", borderColor: "rgba(168,85,247,0.1)" }}
                    data-testid={`admin-bounty-${bounty.id}`}
                  >
                    <div className="w-2 h-10 rounded-full flex-shrink-0" style={{ background: bounty.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: "rgba(240,171,252,0.85)" }}>{bounty.title}</p>
                      <p className="text-xs" style={{ color: "rgba(196,181,253,0.5)" }}>{bounty.prize} | {bounty.deadline}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setEditingBounty(bounty.id)} data-testid={`button-edit-bounty-${bounty.id}`}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteBountyMut.mutate(bounty.id)} data-testid={`button-delete-bounty-${bounty.id}`}>
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {bountiesData?.length === 0 && (
              <p className="text-sm text-center py-8" style={{ color: "rgba(196,181,253,0.4)" }}>No bounties yet. Add your first one above.</p>
            )}
          </div>
        </section>

        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold" style={{ color: "rgba(240,171,252,0.85)" }}>
              Announcements ({announcementsData?.length ?? 0})
            </h2>
            <Button size="sm" onClick={() => setAddingAnnouncement(true)} disabled={addingAnnouncement} data-testid="button-add-announcement">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Announcement
            </Button>
          </div>

          {addingAnnouncement && (
            <AnnouncementForm onSave={(data) => saveAnnouncement(data)} onCancel={() => setAddingAnnouncement(false)} />
          )}

          <div className="space-y-3">
            {announcementsData?.map((ann) => (
              <div key={ann.id}>
                {editingAnnouncement === ann.id ? (
                  <AnnouncementForm announcement={ann} onSave={(data) => saveAnnouncement(data, ann.id)} onCancel={() => setEditingAnnouncement(null)} />
                ) : (
                  <div
                    className="flex items-center gap-4 p-4 rounded-xl border"
                    style={{ background: "rgba(15,5,28,0.3)", borderColor: "rgba(168,85,247,0.1)" }}
                    data-testid={`admin-announcement-${ann.id}`}
                  >
                    <div className="w-2 h-8 rounded-full flex-shrink-0" style={{ background: ann.color }} />
                    <p className="flex-1 text-xs" style={{ color: "rgba(233,213,255,0.75)" }}>{ann.text}</p>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setEditingAnnouncement(ann.id)} data-testid={`button-edit-announcement-${ann.id}`}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteAnnouncementMut.mutate(ann.id)} data-testid={`button-delete-announcement-${ann.id}`}>
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {announcementsData?.length === 0 && (
              <p className="text-sm text-center py-8" style={{ color: "rgba(196,181,253,0.4)" }}>No announcements yet. Add your first one above.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
