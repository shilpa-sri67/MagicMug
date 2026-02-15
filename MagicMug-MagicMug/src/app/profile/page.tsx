
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { UserProfile, Order } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ShieldAlert, UserCog, Save, XCircle, ShoppingBag, Home } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from '@/hooks/use-toast';
import * as z from 'zod';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Invoice } from '@/components/checkout/Invoice';
import Link from 'next/link';

const allergensList = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'soy', label: 'Soy' },
  { id: 'eggs', label: 'Eggs' },
];

const profileDetailsSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  phone: z.string().optional(),
});

const addressSchema = z.object({
  street: z.string().min(3, "Street is required."),
  city: z.string().min(2, "City is required."),
  zip: z.string().min(5, "A valid ZIP code is required."),
});

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editableName, setEditableName] = useState('');
  const [editableEmail, setEditableEmail] = useState('');
  const [editablePhone, setEditablePhone] = useState('');
  const [editErrors, setEditErrors] = useState<{name?: string; email?: string;}>({});

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editableAddress, setEditableAddress] = useState({ street: '', city: '', zip: ''});
  const [addressErrors, setAddressErrors] = useState<{street?: string; city?: string; zip?: string;}>({});


  useEffect(() => {
    const isLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    if (!isLoggedIn) {
      router.push('/auth?message=login_required');
      return;
    }
    const isAdmin = localStorage.getItem('magicmug-isAdmin') === 'true';
    if (isAdmin) {
      router.push('/cafe/dashboard');
      return;
    }

    const storedUser = localStorage.getItem('magicmug-currentUser');
    if (storedUser) {
      try {
        const profile: UserProfile = JSON.parse(storedUser);
        setUserProfile(profile);
        setSelectedAllergies(profile.allergies || []);
        
        setEditableName(profile.name);
        setEditableEmail(profile.email);
        setEditablePhone(profile.phone || '');
        
        if (profile.address) {
          setEditableAddress(profile.address);
        }

        const allOrdersJSON = localStorage.getItem('magicmug-orders') || '[]';
        const allOrders: Order[] = JSON.parse(allOrdersJSON);
        const userOrders = allOrders.filter(o => o.customerEmail === profile.email).sort((a,b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
        setOrders(userOrders);

      } catch (e) {
        console.error("Error loading profile:", e);
        router.push('/auth?message=profile_error');
        return;
      }
    } else {
      router.push('/auth?message=profile_not_found');
      return;
    }
    setIsLoading(false);
  }, [router]);

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };
  
  const handleSaveAllergies = () => {
    if (!userProfile) return;
    const updatedProfile: UserProfile = { ...userProfile, allergies: selectedAllergies };
    updateLocalStorageProfile(updatedProfile);
    toast({ title: "Allergies Updated", description: "Your allergy information has been saved." });
  };
  
  const handleEditDetailsToggle = () => {
    if (!isEditingDetails && userProfile) {
      setEditableName(userProfile.name);
      setEditableEmail(userProfile.email);
      setEditablePhone(userProfile.phone || '');
      setEditErrors({});
    }
    setIsEditingDetails(!isEditingDetails);
  };
  
  const handleEditAddressToggle = () => {
    if(!isEditingAddress && userProfile?.address) {
        setEditableAddress(userProfile.address);
        setAddressErrors({});
    }
     setIsEditingAddress(!isEditingAddress);
  }

  const updateLocalStorageProfile = (updatedProfile: UserProfile, oldEmail?: string) => {
    const emailToUpdate = oldEmail || updatedProfile.email;
    localStorage.setItem('magicmug-currentUser', JSON.stringify(updatedProfile));
    
    let users = {};
    try {
        const usersJSON = localStorage.getItem('magicmug-users') || '{}';
        users = JSON.parse(usersJSON);
    } catch(e) {
        console.error("Failed to parse users from localStorage for profile update", e);
        return;
    }


    if (users[emailToUpdate]) {
        if (oldEmail && oldEmail !== updatedProfile.email) {
            delete users[oldEmail];
        }
        users[updatedProfile.email] = { ...users[emailToUpdate], profile: updatedProfile };
        localStorage.setItem('magicmug-users', JSON.stringify(users));
    }
    setUserProfile(updatedProfile);
  };

  const handleSaveDetails = () => {
    if (!userProfile) return;
    const validation = profileDetailsSchema.safeParse({ name: editableName, email: editableEmail, phone: editablePhone });
    if (!validation.success) {
      const errors: any = {};
      validation.error.errors.forEach(err => { errors[err.path[0] as string] = err.message; });
      setEditErrors(errors);
      return;
    }
    setEditErrors({});
    const oldEmail = userProfile.email;
    const updatedProfile = { ...userProfile, name: editableName, email: editableEmail, phone: editablePhone };
    updateLocalStorageProfile(updatedProfile, oldEmail);
    toast({ title: "Profile Updated", description: "Your details have been saved." });
    setIsEditingDetails(false);
  };

  const handleSaveAddress = () => {
    if (!userProfile) return;
    const validation = addressSchema.safeParse(editableAddress);
    if (!validation.success) {
      const errors: any = {};
      validation.error.errors.forEach(err => { errors[err.path[0] as string] = err.message; });
      setAddressErrors(errors);
      return;
    }
    setAddressErrors({});
    const updatedProfile = { ...userProfile, address: editableAddress };
    updateLocalStorageProfile(updatedProfile);
    toast({ title: "Address Updated", description: "Your delivery address has been saved." });
    setIsEditingAddress(false);
  }

  if (isLoading) {
    return <div className="text-center py-10">Loading profile...</div>;
  }
  if (!userProfile) {
    return <div className="text-center py-10">User profile not found. Please try logging in again.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-4xl font-bold mb-4 text-primary">My Profile</h1>
      <Card className="shadow-xl">
        <CardHeader className="text-center pb-4">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-primary shadow-md">
             <AvatarImage src={`https://api.dicebear.com/8.x/bottts-neutral/svg?seed=${userProfile.name}`} alt={userProfile.name} />
            <AvatarFallback className="text-3xl bg-primary/20 text-primary font-semibold">
              {getInitials(userProfile.name)}
            </AvatarFallback>
          </Avatar>
           {!isEditingDetails ? (
            <>
              <CardTitle className="text-3xl">{userProfile.name}</CardTitle>
              <CardDescription className="text-lg text-muted-foreground">{userProfile.email}</CardDescription>
              {userProfile.phone && <p className="text-md text-muted-foreground">{userProfile.phone}</p>}
              <Button onClick={handleEditDetailsToggle} variant="outline" size="sm" className="mt-2 mx-auto">
                <UserCog className="mr-2 h-4 w-4" /> Edit Profile
              </Button>
            </>
          ) : (
            <div className="space-y-3 text-left px-8 max-w-lg mx-auto">
               <div>
                <Label htmlFor="profileName">Name</Label>
                <Input id="profileName" value={editableName} onChange={(e) => setEditableName(e.target.value)} />
                {editErrors.name && <p className="text-sm text-destructive mt-1">{editErrors.name}</p>}
              </div>
               <div>
                <Label htmlFor="profileEmail">Email</Label>
                <Input id="profileEmail" type="email" value={editableEmail} disabled />
                 {editErrors.email && <p className="text-sm text-destructive mt-1">{editErrors.email}</p>}
              </div>
              <div>
                <Label htmlFor="profilePhone">Phone</Label>
                 <Input id="profilePhone" type="tel" value={editablePhone} onChange={(e) => setEditablePhone(e.target.value)} />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button onClick={handleEditDetailsToggle} variant="ghost"><XCircle className="mr-2 h-4 w-4"/>Cancel</Button>
                <Button onClick={handleSaveDetails}><Save className="mr-2 h-4 w-4"/>Save</Button>
              </div>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
            <Separator/>
             <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary flex items-center"><Home className="mr-2 h-5 w-5" /> Delivery Address</h3>
                {!isEditingAddress ? (
                    <div>
                        {userProfile.address?.street ? (
                             <div className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/30">
                                <p>{userProfile.address.street}</p>
                                <p>{userProfile.address.city}, {userProfile.address.zip}</p>
                            </div>
                        ): (
                            <p className="text-sm text-muted-foreground">No address saved.</p>
                        )}
                         <Button onClick={handleEditAddressToggle} variant="outline" size="sm" className="mt-2">
                             <UserCog className="mr-2 h-4 w-4" /> {userProfile.address?.street ? "Edit Address" : "Add Address"}
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div>
                            <Label htmlFor="street">Street</Label>
                            <Input id="street" value={editableAddress.street} onChange={(e) => setEditableAddress({...editableAddress, street: e.target.value})} />
                            {addressErrors.street && <p className="text-sm text-destructive mt-1">{addressErrors.street}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="city">City</Label>
                                <Input id="city" value={editableAddress.city} onChange={(e) => setEditableAddress({...editableAddress, city: e.target.value})} />
                                {addressErrors.city && <p className="text-sm text-destructive mt-1">{addressErrors.city}</p>}
                            </div>
                            <div>
                                <Label htmlFor="zip">ZIP Code</Label>
                                <Input id="zip" value={editableAddress.zip} onChange={(e) => setEditableAddress({...editableAddress, zip: e.target.value})} />
                                {addressErrors.zip && <p className="text-sm text-destructive mt-1">{addressErrors.zip}</p>}
                            </div>
                        </div>
                        <div className="flex gap-2 justify-end pt-2">
                            <Button onClick={handleEditAddressToggle} variant="ghost"><XCircle className="mr-2 h-4 w-4"/>Cancel</Button>
                            <Button onClick={handleSaveAddress}><Save className="mr-2 h-4 w-4"/>Save Address</Button>
                        </div>
                    </div>
                )}
            </div>
            <Separator />
            <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary flex items-center"><ShieldAlert className="mr-2 h-5 w-5" /> Allergy Information</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {allergensList.map(allergen => (
                    <div key={allergen.id} className="flex items-center space-x-2">
                    <Checkbox 
                        id={`profile-allergy-${allergen.id}`}
                        checked={selectedAllergies.includes(allergen.label)}
                        onCheckedChange={(checked) => setSelectedAllergies(prev => checked ? [...prev, allergen.label] : prev.filter(label => label !== allergen.label))}
                        className="h-5 w-5"
                    />
                    <Label htmlFor={`profile-allergy-${allergen.id}`} className="font-normal text-md cursor-pointer flex-grow">
                        {allergen.label}
                    </Label>
                    </div>
                ))}
                </div>
                <Button onClick={handleSaveAllergies}>
                <Save className="mr-2 h-4 w-4" /> Save Allergies
                </Button>
            </div>
            <Separator />
             <div className="space-y-4">
                <h3 className="text-xl font-semibold text-primary flex items-center"><ShoppingBag className="mr-2 h-5 w-5" /> Order History</h3>
                {orders.length > 0 ? (
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                        {orders.map(order => (
                            <Card key={order.id} className="p-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold">Order #{order.id.slice(-6)}</p>
                                        <p className="text-sm text-muted-foreground">{new Date(order.orderDate).toLocaleDateString()}</p>
                                        <p className="text-sm font-bold text-primary">₹{order.totalPrice.toFixed(2)}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <Link href={`/tracking/${order.id}`}>
                                            <Button variant="outline" size="sm">Track Order</Button>
                                        </Link>
                                         <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button size="sm">View Receipt</Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent className="max-w-lg">
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Your Receipt</AlertDialogTitle>
                                                </AlertDialogHeader>
                                                <div className="scale-90 flex justify-center">
                                                    <Invoice order={order} />
                                                </div>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Close</AlertDialogCancel>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                ): (
                    <p className="text-muted-foreground text-center py-4">You have no past orders.</p>
                )}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
