import React, { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Users, 
  Shield, 
  Search, 
  Plus, 
  Trash2, 
  GraduationCap,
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

interface AdminAngkatanAssignment {
  id: string;
  user_id: string;
  angkatan: number;
}

const angkatanOptions = Array.from({ length: 61 }, (_, i) => {
  const year = 1964 + i + (i >= 15 ? 1 : 0);
  return { value: i + 1, label: `Angkatan ${i + 1} - ${year}`, year };
});

const AdminAngkatanManagement = () => {
  const [loading, setLoading] = useState(true);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [allUserRoles, setAllUserRoles] = useState<{ user_id: string; role: string }[]>([]);
  const [assignments, setAssignments] = useState<AdminAngkatanAssignment[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [selectedAngkatan, setSelectedAngkatan] = useState<string>("");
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
      .select("user_id, role");
    
    setAllUserRoles(rolesData || []);

    // Fetch admin angkatan assignments
    const { data: assignmentsData } = await supabase
      .from("admin_angkatan_assignments")
      .select("*");
    
    setAssignments(assignmentsData || []);
  };

  const getAdminAngkatanAssignments = (userId: string) => {
    return assignments.filter(a => a.user_id === userId);
  };

  const isAdminAngkatan = (userId: string) => {
    return allUserRoles.some(r => r.user_id === userId && r.role === "admin_angkatan");
  };

  const handleAddAdminAngkatan = async () => {
    if (!selectedUser || !selectedAngkatan) return;

    try {
      // First, add the admin_angkatan role if not exists
      const hasRole = allUserRoles.some(
        r => r.user_id === selectedUser.id && r.role === "admin_angkatan"
      );

      if (!hasRole) {
        const { error: roleError } = await supabase
          .from("user_roles")
          .insert({ user_id: selectedUser.id, role: "admin_angkatan" as any });

        if (roleError) throw roleError;
      }

      // Check if assignment already exists
      const existingAssignment = assignments.find(
        a => a.user_id === selectedUser.id && a.angkatan === parseInt(selectedAngkatan)
      );

      if (existingAssignment) {
        toast({
          title: "Assignment sudah ada",
          description: `User sudah menjadi admin untuk angkatan ${selectedAngkatan}`,
          variant: "destructive"
        });
        return;
      }

      // Add the angkatan assignment
      const { error: assignError } = await supabase
        .from("admin_angkatan_assignments")
        .insert({ user_id: selectedUser.id, angkatan: parseInt(selectedAngkatan) });

      if (assignError) throw assignError;

      toast({
        title: "Berhasil",
        description: `Admin Angkatan ${selectedAngkatan} berhasil ditambahkan`
      });

      await fetchData();
      setIsDialogOpen(false);
      setSelectedUser(null);
      setSelectedAngkatan("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleRemoveAssignment = async (userId: string, angkatan: number) => {
    try {
      const { error } = await supabase
        .from("admin_angkatan_assignments")
        .delete()
        .eq("user_id", userId)
        .eq("angkatan", angkatan);

      if (error) throw error;

      // Check if user has any remaining assignments
      const remainingAssignments = assignments.filter(
        a => a.user_id === userId && a.angkatan !== angkatan
      );

      // If no remaining assignments, remove the admin_angkatan role
      if (remainingAssignments.length === 0) {
        await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", userId)
          .eq("role", "admin_angkatan" as any);
      }

      toast({
        title: "Berhasil",
        description: `Admin Angkatan ${angkatan} berhasil dihapus`
      });

      await fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const filteredProfiles = profiles.filter(p =>
    p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const adminAngkatanUsers = profiles.filter(p => isAdminAngkatan(p.id));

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
              <GraduationCap className="w-8 h-8 text-primary" />
              Admin Angkatan Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Kelola admin per angkatan yang hanya bisa verifikasi alumni angkatannya
            </p>
          </div>

          {/* Current Admin Angkatan */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                Admin Angkatan Saat Ini
              </CardTitle>
              <CardDescription>
                Daftar user yang memiliki role Admin Angkatan dan angkatan yang mereka kelola
              </CardDescription>
            </CardHeader>
            <CardContent>
              {adminAngkatanUsers.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Belum ada Admin Angkatan
                </p>
              ) : (
                <div className="space-y-4">
                  {adminAngkatanUsers.map(admin => {
                    const userAssignments = getAdminAngkatanAssignments(admin.id);
                    return (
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
                          {userAssignments.map(assignment => (
                            <Badge 
                              key={assignment.id} 
                              variant="secondary"
                              className="flex items-center gap-1"
                            >
                              Angkatan {assignment.angkatan}
                              <button
                                onClick={() => handleRemoveAssignment(admin.id, assignment.angkatan)}
                                className="ml-1 hover:text-destructive"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Add Admin Angkatan */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Tambah Admin Angkatan
              </CardTitle>
              <CardDescription>
                Cari user dan tambahkan sebagai admin angkatan tertentu
              </CardDescription>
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
                        setIsDialogOpen(true);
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
                        {getAdminAngkatanAssignments(profile.id).map(a => (
                          <Badge key={a.id} variant="outline" className="text-xs">
                            Angkatan {a.angkatan}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dialog for adding angkatan */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Admin Angkatan</DialogTitle>
              </DialogHeader>
              
              {selectedUser && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <Avatar>
                      <AvatarImage src={selectedUser.avatar_url || undefined} />
                      <AvatarFallback>{selectedUser.full_name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{selectedUser.full_name}</p>
                      <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Pilih Angkatan</label>
                    <Select value={selectedAngkatan} onValueChange={setSelectedAngkatan}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih angkatan yang dikelola" />
                      </SelectTrigger>
                      <SelectContent className="max-h-64">
                        {angkatanOptions.map(opt => (
                          <SelectItem key={opt.value} value={opt.value.toString()}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button onClick={handleAddAdminAngkatan} disabled={!selectedAngkatan}>
                  Tambahkan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  );
};

export default AdminAngkatanManagement;
