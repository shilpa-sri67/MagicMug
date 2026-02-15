
'use client';

import { useEffect, useState, useMemo } from 'react';
import type { Order, UserProfile } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Utensils, DollarSign, Users, ShoppingBag, Star, Package, PersonStanding, CheckCircle, Coffee, PackageCheck, ChevronsRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from '@/hooks/use-toast';

export default function CafeDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = () => {
      const storedOrders = localStorage.getItem('magicmug-orders');
      if (storedOrders) {
        try {
          const parsedOrders: Order[] = JSON.parse(storedOrders);
          parsedOrders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
          setOrders(parsedOrders);
        } catch (e) {
          console.error("Failed to parse orders from localStorage", e);
        }
      }

      const storedUsers = localStorage.getItem('magicmug-users');
       if (storedUsers) {
        try {
          const usersData = JSON.parse(storedUsers);
          const userProfiles = Object.values(usersData).map((user: any) => user.profile);
          setUsers(userProfiles as UserProfile[]);
        } catch(e) {
          console.error("Failed to parse users from localStorage", e);
        }
      }
    };

    fetchData(); // Initial fetch
    const intervalId = setInterval(fetchData, 2000); // Poll every 2 seconds

    return () => clearInterval(intervalId); // Cleanup on component unmount
  }, []);

  const totalRevenue = useMemo(() => orders.reduce((acc, order) => acc + order.totalPrice, 0), [orders]);
  const totalOrders = useMemo(() => orders.length, [orders]);

  const handleUpdateStatus = (orderId: string, newStatus: Order['status']) => {
    const updatedOrders = orders.map(order => {
      if (order.id === orderId) {
        return { ...order, status: newStatus };
      }
      return order;
    });
    // We don't need to call setOrders here, the polling will pick up the change
    localStorage.setItem('magicmug-orders', JSON.stringify(updatedOrders));
    toast({ title: `Order #${orderId.slice(-4)}`, description: `Status updated to "${newStatus}"`});
  };

  const getNextStatus = (currentStatus: Order['status']): Order['status'] | null => {
      const statuses: Order['status'][] = ['confirmed', 'brewing', 'ready'];
      const currentIndex = statuses.indexOf(currentStatus);
      if (currentIndex < statuses.length - 1) {
          return statuses[currentIndex + 1];
      }
      return null;
  }

  const StatusBadge = ({ status }: { status: Order['status']}) => {
    const statusInfo = {
      confirmed: { icon: CheckCircle, color: 'bg-blue-500', label: 'Confirmed'},
      brewing: { icon: Coffee, color: 'bg-yellow-500 animate-pulse', label: 'Brewing'},
      ready: { icon: PackageCheck, color: 'bg-green-500', label: 'Ready'},
    };
    const { icon: Icon, color, label } = statusInfo[status];
    return <Badge className={`text-white ${color}`}><Icon className="mr-1 h-3 w-3"/>{label}</Badge>
  }


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Cafe Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">from all orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{totalOrders}</div>
             <p className="text-xs text-muted-foreground">in total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{users.length}</div>
            <p className="text-xs text-muted-foreground">customers signed up</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8</div>
            <p className="text-xs text-muted-foreground">from all rated orders</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>A list of the most recent customer orders.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[600px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-card">
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map(order => {
                  const nextStatus = getNextStatus(order.status);
                  return (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-sm text-muted-foreground">{order.customerEmail}</div>
                    </TableCell>
                    <TableCell>₹{order.totalPrice.toFixed(2)}</TableCell>
                    <TableCell>
                        <Badge variant="outline" className="flex items-center w-fit">
                            {order.orderType === 'delivery' ? <Package className="mr-1 h-3 w-3"/> : <PersonStanding className="mr-1 h-3 w-3"/>}
                            {order.orderType}
                        </Badge>
                    </TableCell>
                     <TableCell>
                        <StatusBadge status={order.status} />
                     </TableCell>
                    <TableCell>
                        {formatDistanceToNow(new Date(order.orderDate), { addSuffix: true })}
                    </TableCell>
                     <TableCell className="text-right">
                        {nextStatus ? (
                            <Button size="sm" onClick={() => handleUpdateStatus(order.id, nextStatus)}>
                                Next: {nextStatus} <ChevronsRight className="ml-1 h-4 w-4"/>
                            </Button>
                        ): (
                             <Button size="sm" variant="ghost" disabled>Completed</Button>
                        )}
                    </TableCell>
                  </TableRow>
                )})}
              </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Profiles</CardTitle>
            <CardDescription>Customer details and preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {users.map(user => (
                <div key={user.email} className="flex items-center justify-between p-2 border rounded-md">
                  <div>
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    {user.phone && <p className="text-xs text-muted-foreground">{user.phone}</p>}
                    {user.address && <p className="text-xs text-muted-foreground italic mt-1">{user.address.street}, {user.address.city}</p>}
                  </div>
                  {user.allergies && user.allergies.length > 0 && (
                    <div className="flex flex-wrap gap-1 max-w-[40%] justify-end">
                      {user.allergies.map(allergy => (
                        <Badge key={allergy} variant="secondary">{allergy}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
