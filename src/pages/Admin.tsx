import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DollarSign,
  Edit3,
  MessageCircleMore,
  BellIcon,
  Trash2Icon,
  TrendingUp,
  Users,
  CheckCircle,
  Copy,
  Check,
  ArrowDownLeft,
} from "lucide-react";
import {
  useDeleteUser,
  useGetAllUser,
  useGetSpecialData,
  useUpdateSpecialData,
  useUpdateUser,
} from "@/lib/query/api";
import {
  COLLECTION_ID_MESSAGES,
  DATABASE_ID,
  databases,
  NOTIFICATION_COLLECTION_ID,
} from "@/lib/appwrite/appWriteConfig";
import { Query } from "appwrite";
import { MessageIconWithCounter } from "@/components/Avatar";
import { useUserContext } from "@/context/AuthProvider";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import EmailSenderForm from "@/components/EmailSender";

// ====================== BALANCE UPDATE DIALOG ======================
function AlertDialogDemo({
  userId,
  profite,
  setProfite,
  balanceAmount,
  setBalanceAmount,
  user_balance,
  user_profile,
}: {
  userId: string;
  profite;
  setProfite: (p: string) => void;
  balanceAmount: string;
  setBalanceAmount: (p: string) => void;
  user_balance: number;
  user_profile: number;
}) {
  const { mutateAsync: update, isPending: isUpdating } = useUpdateUser();

  const getValues = () => {
    setBalanceAmount(user_balance);
    setProfite(user_profile);
  };

  const handleBalanceUpdate = async () => {
    if (!balanceAmount || !profite) return;
    const formData = {
      userId,
      payload: {
        profite: parseFloat(profite),
        available_balance: parseFloat(balanceAmount),
      },
    };

    try {
      await update(formData);
      toast.success("User successfully updated");
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBalanceAmount("");
      setProfite("");
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="mr-2"
          onClick={getValues}
        >
          <Edit3 className="w-4 h-4 mr-1" />
          Edit Balance
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Update User Balance</AlertDialogTitle>
          <AlertDialogDescription>
            This action will update the user's balance and profit values.
          </AlertDialogDescription>
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Update User Balance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="balance">New Balance Amount</Label>
                <Input
                  id="balance"
                  type="number"
                  placeholder="Enter new balance"
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profit">Profit</Label>
                <Input
                  id="profit"
                  type="number"
                  placeholder="Enter new profit"
                  value={profite}
                  onChange={(e) => setProfite(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleBalanceUpdate}>
            {isUpdating ? "Updating..." : "Continue"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ====================== DELETE USER DIALOG ======================
function DeleteUserDialog({ userId }: { userId: string }) {
  const { mutateAsync: deleteUser, isPending: isDeleting } = useDeleteUser();
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    try {
      const del = await deleteUser(userId);
      if (del) setOpen(false);
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="mr-2">
          <Trash2Icon className="w-4 h-4 mr-1" />
          Delete User
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the user.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={isDeleting} onClick={handleDelete}>
            {isDeleting ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ====================== MAIN ADMIN COMPONENT ======================
const Admin = () => {
  const navigate = useNavigate();
  const [balanceAmount, setBalanceAmount] = useState("");
  const [profite, setProfite] = useState("");
  const { user } = useUserContext();

  const { data: users, isPending } = useGetAllUser();
  const { data } = useGetSpecialData();
  const [address, setAddress] = useState("");
  const [currency, setCurrency] = useState("");
  const [copied, setCopied] = useState(false);
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});
  const [notCount, setNotCount] = useState<Record<string, number>>({});
  const { mutateAsync: updatingSpecialData, isPending: isUpdating } =
    useUpdateSpecialData();

  // 🔍 New search functionality
  const [searchTerm, setSearchTerm] = useState("");
  const filteredUsers = users?.allUsers?.filter((u) => {
    const term = searchTerm.toLowerCase();
    return (
      u?.user_name?.toLowerCase().includes(term) ||
      u?.email?.toLowerCase().includes(term)
    );
  });

  const copyAddress = () => {
    if (!data?.transaction_code) return toast.error("Failed to copy");
    navigator.clipboard.writeText(data.transaction_code);
    setCopied(true);
    toast.success("Deposit address copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const updateSData = async () => {
    if (!address?.trim()) return toast.error("Bitcoin Address cannot be empty");
    const payload = {
      dataId: data?.$id,
      payload: { transaction_code: address.trim(), currency },
    };
    try {
      await updatingSpecialData(payload);
      toast.success("Bitcoin Address successfully updated");
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setAddress("");
    }
  };

  const route = (to: string) => navigate(to);

  useEffect(() => {
    if (!users) return;
    const fetchCounts = async () => {
      const newCounts: Record<string, number> = {};
      const notCounts: Record<string, number> = {};
      for (const u of users?.allUsers) {
        try {
          const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID_MESSAGES, [
            Query.equal("sender_id", u.user_id),
            Query.isNull("readAt"),
          ]);
          newCounts[u.user_id] = response.total;
        } catch {
          newCounts[u.user_id] = 0;
        }

        try {
          const response = await databases.listDocuments(DATABASE_ID, NOTIFICATION_COLLECTION_ID, [
            Query.equal("user_id", u.user_id),
            Query.isNull("readAt"),
          ]);
          notCounts[u.user_id] = response.total;
        } catch {
          notCounts[u.user_id] = 0;
        }
      }
      setMessageCounts(newCounts);
      setNotCount(notCounts);
    };
    fetchCounts();
  }, [users]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Badge variant="outline" className="text-green-600 border-green-600">
          <CheckCircle className="w-4 h-4 mr-1" />
          System Online
        </Badge>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="emails" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Email
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Users
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users?.count} Users</div>
                <p className="text-xs text-muted-foreground">System balance</p>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ArrowDownLeft className="h-5 w-5 mr-2 text-primary" />
                  Your Deposit Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Wallet Address</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={data?.transaction_code || ""}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button
                      onClick={copyAddress}
                      variant="outline"
                      size="icon"
                      className="shrink-0"
                    >
                      {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Input
                  placeholder="Transaction Code"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="font-mono text-sm"
                />

                <Input
                  value={currency}
                  placeholder="Current wallet"
                  onChange={(e) => setCurrency(e.target.value)}
                  className="font-mono text-sm"
                />

                <Button
                  onClick={updateSData}
                  variant="outline"
                  className="w-full bg-blue-600 text-white"
                >
                  {isUpdating ? "Updating Address..." : "Submit"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4 overflow-auto">
          <Card className="bg-transparent">
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Manage user profiles and balances
              </CardDescription>

              {/* 🔍 Search bar */}
              <div className="mt-4 flex gap-2">
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
                {searchTerm && (
                  <Button variant="outline" onClick={() => setSearchTerm("")}>
                    Clear
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>User ID</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Profite</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Chat</TableHead>
                    <TableHead>Notification</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredUsers?.length > 0 ? (
                    filteredUsers.map((user) => (
                      <TableRow key={user.$id}>
                        <TableCell className="font-medium">
                          {user?.user_name}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {"user_" + user.$id.slice(0, 4).toUpperCase()}...
                        </TableCell>
                        <TableCell>
                          ${(user?.available_balance || 0).toLocaleString()}
                        </TableCell>
                        <TableCell>{user?.profite}</TableCell>
                        <TableCell>{user?.email || "unset"}</TableCell>
                        <TableCell>{user?.phone || "unset"}</TableCell>
                        <TableCell>{user?.address || "unset"}</TableCell>
                        <TableCell>
                          <MessageIconWithCounter
                            count={messageCounts[user.user_id] || 0}
                            to={`/admin-chat/${user.user_id}`}
                            onClick={() => route(`/admin-chat/${user.user_id}`)}
                            Icon={MessageCircleMore}
                          />
                        </TableCell>
                        <TableCell>
                          <MessageIconWithCounter
                            count={notCount[user.user_id] || 0}
                            to={`chat/${user?.user_id}`}
                            onClick={() =>
                              route(`/notifications/${user?.user_id}`)
                            }
                            Icon={BellIcon}
                          />
                        </TableCell>
                        <TableCell>
                          <AlertDialogDemo
                            user_profile={user?.profite}
                            user_balance={user?.available_balance}
                            profite={profite}
                            setProfite={setProfite}
                            balanceAmount={balanceAmount}
                            setBalanceAmount={setBalanceAmount}
                            userId={user?.$id}
                          />
                          <DeleteUserDialog userId={user?.$id} />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={10}
                        className="text-center py-4 text-muted-foreground"
                      >
                        No users found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Emails Tab */}
        <TabsContent value="emails" className="space-y-4">
          <EmailSenderForm />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Admin;
