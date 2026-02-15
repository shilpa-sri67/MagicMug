
"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { UserProfile } from '@/lib/types';

const allergensList = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'soy', label: 'Soy' },
  { id: 'eggs', label: 'Eggs' },
];

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  loginId: z.string().min(1, { message: "Admin ID or Email is required." }),
  password: z.string().min(1, { message: "Password is required." }),
});

type SignupFormValues = z.infer<typeof signupSchema>;
type LoginFormValues = z.infer<typeof loginSchema>;

export function AuthForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', phone: '' },
  });

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { loginId: '', password: '' },
  });

  const handleAllergyChange = (allergyId: string, checked: boolean | 'indeterminate') => {
    setSelectedAllergies(prev =>
      checked ? [...prev, allergyId] : prev.filter(id => id !== allergyId)
    );
  };

  const onSignupSubmit: SubmitHandler<SignupFormValues> = (data) => {
    const userProfile: UserProfile = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      allergies: selectedAllergies,
    };
    
    const userRecord = { profile: userProfile, password: data.password };
    
    let users: { [key: string]: any } = {};
    try {
      const usersJSON = localStorage.getItem('magicmug-users') || '{}';
      users = JSON.parse(usersJSON);
    } catch (e) {
      console.error("Failed to parse users from localStorage on signup:", e);
      toast({ title: "Signup Failed", description: "An error occurred. Please try clearing your site data and trying again.", variant: "destructive" });
      return;
    }

    if (users[data.email]) {
        toast({ title: "Signup Failed", description: "An account with this email already exists.", variant: "destructive" });
        return;
    }

    users[data.email] = userRecord;
    localStorage.setItem('magicmug-users', JSON.stringify(users));
    localStorage.setItem('magicmug-currentUser', JSON.stringify(userProfile));
    localStorage.setItem('magicmug-isLoggedIn', 'true');
    localStorage.removeItem('magicmug-isAdmin');

    toast({ title: "Signup Successful!", description: "Welcome to Magic Mug!" });
    router.push('/menu');
  };

  const onLoginSubmit: SubmitHandler<LoginFormValues> = (data) => {
    // Check for hardcoded admin credentials
    if (data.loginId === '121212' && data.password === '121212') {
      localStorage.setItem('magicmug-isLoggedIn', 'true');
      localStorage.setItem('magicmug-isAdmin', 'true');
      localStorage.removeItem('magicmug-currentUser');
      toast({ title: "Admin Login Successful!", description: "Welcome back, Admin!" });
      router.push('/cafe/dashboard');
      return;
    }

    // Standard user login
    const usersJSON = localStorage.getItem('magicmug-users');
    if (usersJSON) {
      try {
        const users = JSON.parse(usersJSON);
        const userRecord = users[data.loginId];

        if (userRecord && userRecord.password === data.password) {
          localStorage.setItem('magicmug-currentUser', JSON.stringify(userRecord.profile));
          localStorage.setItem('magicmug-isLoggedIn', 'true');
          localStorage.removeItem('magicmug-isAdmin');
          toast({ title: "Login Successful!", description: "Welcome back!" });
          router.push('/menu');
          return;
        }
      } catch(e) {
        console.error("Failed to parse users from localStorage on login:", e);
      }
    }
    toast({ title: "Login Failed", description: "Invalid credentials.", variant: "destructive" });
  };

  return (
    <Tabs defaultValue="login" className="w-full max-w-lg">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Login</TabsTrigger>
        <TabsTrigger value="signup">Sign Up</TabsTrigger>
      </TabsList>
      
      <TabsContent value="login">
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your email or Admin ID to access your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="loginId">Email or Admin ID</Label>
                <Input id="loginId" {...loginForm.register('loginId')} />
                {loginForm.formState.errors.loginId && <p className="text-sm text-destructive">{loginForm.formState.errors.loginId.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-login">Password</Label>
                <Input id="password-login" type="password" {...loginForm.register('password')} />
                {loginForm.formState.errors.password && <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Login</Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="signup">
        <Card>
          <CardHeader>
            <CardTitle>Create an Account</CardTitle>
            <CardDescription>Enter your details to join Magic Mug.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...signupForm.register('name')} />
                {signupForm.formState.errors.name && <p className="text-sm text-destructive">{signupForm.formState.errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-signup">Email</Label>
                <Input id="email-signup" type="email" {...signupForm.register('email')} />
                {signupForm.formState.errors.email && <p className="text-sm text-destructive">{signupForm.formState.errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-signup">Password</Label>
                <Input id="password-signup" type="password" {...signupForm.register('password')} />
                {signupForm.formState.errors.password && <p className="text-sm text-destructive">{signupForm.formState.errors.password.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number (Optional)</Label>
                <Input id="phone" type="tel" {...signupForm.register('phone')} />
              </div>
              
              <div className="space-y-4">
                <Label className="text-base font-semibold">Allergy Information (Optional)</Label>
                {allergensList.map(allergen => (
                  <div key={allergen.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={allergen.id} 
                      onCheckedChange={(checked) => handleAllergyChange(allergen.label, checked)}
                      checked={selectedAllergies.includes(allergen.label)}
                    />
                    <Label htmlFor={allergen.id} className="font-normal text-sm">{allergen.label}</Label>
                  </div>
                ))}
              </div>

              <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Create Account</Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
