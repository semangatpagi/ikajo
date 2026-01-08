import React, { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Users, 
  Shield, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Crown,
  ChevronUp,
  ChevronDown,
  UserCheck
} from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  angkatan: number | null;
}

interface UserRole {
  id: string;
  user_id: string;
  role: string;
}

interface BoardMember {
  id: string;
  user_id: string | null;
  name: string;
  position: string;
  position_order: number;
  avatar_url: string | null;
  is_active: boolean;
  period_start: number;
  period_end: number;
}

const ADMIN_ROLES = [
  { value: "superadmin", label: "Super Admin", description: "Akses penuh ke semua fitur" },
  { value: "admin_membership", label: "Admin Membership", description: "Kelola data alumni dan membership" },
  { value: "admin_content", label: "Admin Content", description: "Kelola news, event, dan lowongan kerja" },
  { value: "finance", label: "Admin Finance", description: "Kelola keuangan dan iuran" },
];

const RoleManagement = () => {
  const [loading, setLoading] = useState(true);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [allUserRoles, setAllUserRoles] = useState<UserRole[]>([]);
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isBoardDialogOpen, setIsBoardDialogOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<BoardMember | null>(null);
  const [boardForm, setBoardForm] = useState({
    user_id: "",
    name: "",
    position: "",
    position_order: 999
  });
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [showUserSuggestions, setShowUserSuggestions] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/login");
      return;
    }

    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    const userRoleList = roles?.map(r => r.role) || [];
    setUserRoles(userRoleList);

    if (!userRoleList.includes("superadmin")) {
      toast({
        title: "Access Denied",
        description: "Halaman ini hanya untuk Superadmin",
        variant: "destructive"
      });
      navigate("/admin");
      return;
    }

    await fetchData();
    setLoading(false);
  };

  const fetchData = async () => {
    // Fetch all profiles
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, full_name, email, avatar_url, angkatan")
      .order("full_name");
    
    setProfiles(profilesData || []);

    // Fetch all user roles
    const { data: rolesData } = await supabase
      .from("user_roles")
      .select("*");
    
    setAllUserRoles(rolesData || []);

    // Fetch board members
    const { data: boardData } = await supabase
      .from("board_members")
      .select("*")
      .order("position_order");
    
    setBoardMembers(boardData || []);
  };

  const getUserAdminRoles = (userId: string) => {
    return allUserRoles
      .filter(r => r.user_id === userId && ["superadmin", "admin_membership", "admin_content", "finance"].includes(r.role))
      .map(r => r.role);
  };

  const handleAddRole = async () => {
    if (!selectedUser || !selectedRole) return;

    // Check if role already exists
    const existingRole = allUserRoles.find(
      r => r.user_id === selectedUser.id && r.role === selectedRole
    );

    if (existingRole) {
      toast({
        title: "Role sudah ada",
        description: `User sudah memiliki role ${selectedRole}`,
        variant: "destructive"
      });
      return;
    }

    type AppRole = "admin_content" | "admin_membership" | "alumni" | "alumni_plus" | "finance" | "superadmin";

    const { error } = await supabase
      .from("user_roles")
      .insert({ user_id: selectedUser.id, role: selectedRole as AppRole });

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Berhasil",
      description: `Role ${selectedRole} berhasil ditambahkan`
    });

    await fetchData();
    setIsRoleDialogOpen(false);
    setSelectedUser(null);
    setSelectedRole("");
  };

  const handleRemoveRole = async (userId: string, role: string) => {
    type AppRole = "admin_content" | "admin_membership" | "alumni" | "alumni_plus" | "finance" | "superadmin";
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", role as AppRole);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Berhasil",
      description: `Role ${role} berhasil dihapus`
    });

    await fetchData();
  };

  const handleSaveBoardMember = async () => {
    if (!boardForm.name || !boardForm.position) {
      toast({
        title: "Error",
        description: "Nama dan jabatan harus diisi",
        variant: "destructive"
      });
      return;
    }

    // Get avatar from linked user if any
    let avatarUrl = null;
    if (boardForm.user_id) {
      const linkedProfile = profiles.find(p => p.id === boardForm.user_id);
      avatarUrl = linkedProfile?.avatar_url;
    }

    const payload = {
      user_id: boardForm.user_id || null,
      name: boardForm.name,
      position: boardForm.position,
      position_order: boardForm.position_order,
      avatar_url: avatarUrl,
      is_active: true
    };

    if (editingBoard) {
      const { error } = await supabase
        .from("board_members")
        .update(payload)
        .eq("id", editingBoard.id);

      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
        return;
      }
    } else {
      const { error } = await supabase
        .from("board_members")
        .insert(payload);

      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
        return;
      }
    }

    toast({
      title: "Berhasil",
      description: editingBoard ? "Pengurus berhasil diupdate" : "Pengurus berhasil ditambahkan"
    });

    await fetchData();
    setIsBoardDialogOpen(false);
    setEditingBoard(null);
    setBoardForm({ user_id: "", name: "", position: "", position_order: 999 });
  };

  const handleDeleteBoardMember = async (id: string) => {
    const { error } = await supabase
      .from("board_members")
      .delete()
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Berhasil", description: "Pengurus berhasil dihapus" });
    await fetchData();
  };

  const handleMoveOrder = async (id: string, direction: "up" | "down") => {
    const index = boardMembers.findIndex(b => b.id === id);
    if (index === -1) return;

    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= boardMembers.length) return;

    const currentOrder = boardMembers[index].position_order;
    const swapOrder = boardMembers[newIndex].position_order;

    await supabase
      .from("board_members")
      .update({ position_order: swapOrder })
      .eq("id", boardMembers[index].id);

    await supabase
      .from("board_members")
      .update({ position_order: currentOrder })
      .eq("id", boardMembers[newIndex].id);

    await fetchData();
  };

  const openEditBoard = (member: BoardMember) => {
    setEditingBoard(member);
    setBoardForm({
      user_id: member.user_id || "",
      name: member.name,
      position: member.position,
      position_order: member.position_order
    });
    // Set search query if linked to user
    if (member.user_id) {
      const linkedProfile = profiles.find(p => p.id === member.user_id);
      if (linkedProfile) {
        setUserSearchQuery(`${linkedProfile.full_name} (${linkedProfile.email})`);
      }
    } else {
      setUserSearchQuery("");
    }
    setShowUserSuggestions(false);
    setIsBoardDialogOpen(true);
  };

  const openAddBoard = () => {
    setEditingBoard(null);
    setBoardForm({ user_id: "", name: "", position: "", position_order: boardMembers.length + 1 });
    setUserSearchQuery("");
    setShowUserSuggestions(false);
    setIsBoardDialogOpen(true);
  };

  const filteredProfiles = profiles.filter(p =>
    p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const admins = profiles.filter(p => getUserAdminRoles(p.id).length > 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden md:block">
        <AdminSidebar 
          userRoles={userRoles} 
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />
      </div>

      <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "md:ml-20" : "md:ml-64"}`}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              Role & Pengurus Management
            </h1>
            <p className="text-muted-foreground mt-2">Kelola admin roles dan pengurus organisasi</p>
          </div>

          <Tabs defaultValue="roles" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="roles" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Admin Roles
              </TabsTrigger>
              <TabsTrigger value="pengurus" className="flex items-center gap-2">
                <Crown className="w-4 h-4" />
                Pengurus
              </TabsTrigger>
            </TabsList>

            {/* Admin Roles Tab */}
            <TabsContent value="roles" className="space-y-6">
              {/* Current Admins */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5" />
                    Admin Saat Ini
                  </CardTitle>
                  <CardDescription>Daftar user yang memiliki role admin</CardDescription>
                </CardHeader>
                <CardContent>
                  {admins.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">Belum ada admin</p>
                  ) : (
                    <div className="space-y-4">
                      {admins.map(admin => (
                        <div key={admin.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-4">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={admin.avatar_url || undefined} />
                              <AvatarFallback>{admin.full_name.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold">{admin.full_name}</p>
                              <p className="text-sm text-muted-foreground">{admin.email}</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {getUserAdminRoles(admin.id).map(role => (
                              <Badge 
                                key={role} 
                                variant="secondary"
                                className="flex items-center gap-1"
                              >
                                {ADMIN_ROLES.find(r => r.value === role)?.label || role}
                                <button
                                  onClick={() => handleRemoveRole(admin.id, role)}
                                  className="ml-1 hover:text-destructive"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Add Role */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Tambah Admin Role
                  </CardTitle>
                  <CardDescription>Cari user dan tambahkan role admin</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari user berdasarkan nama atau email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  {searchTerm && (
                    <div className="max-h-64 overflow-y-auto border rounded-lg divide-y">
                      {filteredProfiles.slice(0, 10).map(profile => (
                        <div 
                          key={profile.id}
                          className="flex items-center justify-between p-3 hover:bg-muted/50 cursor-pointer"
                          onClick={() => {
                            setSelectedUser(profile);
                            setIsRoleDialogOpen(true);
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={profile.avatar_url || undefined} />
                              <AvatarFallback>{profile.full_name.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{profile.full_name}</p>
                              <p className="text-sm text-muted-foreground">{profile.email}</p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {getUserAdminRoles(profile.id).map(role => (
                              <Badge key={role} variant="outline" className="text-xs">
                                {ADMIN_ROLES.find(r => r.value === role)?.label || role}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Pengurus Tab */}
            <TabsContent value="pengurus" className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Crown className="w-5 h-5" />
                      Pengurus Organisasi
                    </CardTitle>
                    <CardDescription>Pengurus akan ditampilkan di halaman About Us</CardDescription>
                  </div>
                  <Button onClick={openAddBoard}>
                    <Plus className="w-4 h-4 mr-2" />
                    Tambah Pengurus
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">Order</TableHead>
                          <TableHead>Nama</TableHead>
                          <TableHead>Jabatan</TableHead>
                          <TableHead>Linked User</TableHead>
                          <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {boardMembers.map((member, index) => {
                          const linkedProfile = profiles.find(p => p.id === member.user_id);
                          return (
                            <TableRow key={member.id}>
                              <TableCell>
                                <div className="flex flex-col gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    disabled={index === 0}
                                    onClick={() => handleMoveOrder(member.id, "up")}
                                  >
                                    <ChevronUp className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    disabled={index === boardMembers.length - 1}
                                    onClick={() => handleMoveOrder(member.id, "down")}
                                  >
                                    <ChevronDown className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="w-10 h-10">
                                    <AvatarImage src={member.avatar_url || linkedProfile?.avatar_url || undefined} />
                                    <AvatarFallback>{member.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium">{member.name}</span>
                                </div>
                              </TableCell>
                              <TableCell>{member.position}</TableCell>
                              <TableCell>
                                {linkedProfile ? (
                                  <Badge variant="outline">{linkedProfile.full_name}</Badge>
                                ) : (
                                  <span className="text-muted-foreground text-sm">Tidak terhubung</span>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button variant="ghost" size="icon" onClick={() => openEditBoard(member)}>
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="text-destructive"
                                    onClick={() => handleDeleteBoardMember(member.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                        {boardMembers.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                              Belum ada pengurus. Klik "Tambah Pengurus" untuk menambahkan.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Add Role Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Role untuk {selectedUser?.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Pilih Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih role..." />
                </SelectTrigger>
                <SelectContent>
                  {ADMIN_ROLES.map(role => (
                    <SelectItem key={role.value} value={role.value}>
                      <div>
                        <p className="font-medium">{role.label}</p>
                        <p className="text-xs text-muted-foreground">{role.description}</p>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>Batal</Button>
            <Button onClick={handleAddRole}>Tambah Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Board Member Dialog */}
      <Dialog open={isBoardDialogOpen} onOpenChange={setIsBoardDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingBoard ? "Edit Pengurus" : "Tambah Pengurus"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Link ke User (Opsional)</Label>
              <div className="relative">
                <Input
                  value={userSearchQuery}
                  onChange={(e) => {
                    setUserSearchQuery(e.target.value);
                    setShowUserSuggestions(true);
                    // Clear linked user if typing new search
                    if (boardForm.user_id) {
                      setBoardForm(prev => ({ ...prev, user_id: "" }));
                    }
                  }}
                  onFocus={() => setShowUserSuggestions(true)}
                  placeholder="Ketik nama atau email untuk mencari user..."
                />
                {showUserSuggestions && userSearchQuery && (
                  <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {profiles
                      .filter(p => 
                        p.full_name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                        p.email.toLowerCase().includes(userSearchQuery.toLowerCase())
                      )
                      .slice(0, 8)
                      .map(profile => (
                        <div
                          key={profile.id}
                          className="flex items-center gap-3 p-3 hover:bg-muted cursor-pointer"
                          onClick={() => {
                            setBoardForm(prev => ({ 
                              ...prev, 
                              user_id: profile.id,
                              name: prev.name || profile.full_name
                            }));
                            setUserSearchQuery(`${profile.full_name} (${profile.email})`);
                            setShowUserSuggestions(false);
                          }}
                        >
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={profile.avatar_url || undefined} />
                            <AvatarFallback className="text-xs">{profile.full_name.slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{profile.full_name}</p>
                            <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                          </div>
                        </div>
                      ))}
                    {profiles.filter(p => 
                      p.full_name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                      p.email.toLowerCase().includes(userSearchQuery.toLowerCase())
                    ).length === 0 && (
                      <div className="p-3 text-sm text-muted-foreground text-center">
                        Tidak ditemukan user
                      </div>
                    )}
                  </div>
                )}
              </div>
              {boardForm.user_id && (
                <div className="flex items-center gap-2 text-xs text-primary">
                  <Users className="w-3 h-3" />
                  <span>Terhubung ke user</span>
                  <button 
                    type="button"
                    onClick={() => {
                      setBoardForm(prev => ({ ...prev, user_id: "" }));
                      setUserSearchQuery("");
                    }}
                    className="text-destructive hover:underline ml-auto"
                  >
                    Hapus link
                  </button>
                </div>
              )}
              <p className="text-xs text-muted-foreground">Avatar akan otomatis diambil dari profil user jika terhubung</p>
            </div>

            <div className="space-y-2">
              <Label>Nama *</Label>
              <Input
                value={boardForm.name}
                onChange={(e) => setBoardForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Nama lengkap pengurus"
              />
            </div>

            <div className="space-y-2">
              <Label>Jabatan *</Label>
              <Input
                value={boardForm.position}
                onChange={(e) => setBoardForm(prev => ({ ...prev, position: e.target.value }))}
                placeholder="Contoh: Ketua Umum, Sekretaris, dll"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBoardDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSaveBoardMember}>
              {editingBoard ? "Update" : "Tambah"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoleManagement;