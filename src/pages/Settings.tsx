import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import heroBackground from '@/assets/hero-background.jpg';
import { ArrowLeft, User, DollarSign, Save, Wallet, Plus, Minus, Upload, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';

const Settings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { data: profile, refetch } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    monthly_budget: '',
  });

  const [cashFlowAmount, setCashFlowAmount] = useState('');
  const [uploading, setUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Update form when profile loads
  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        age: profile.age?.toString() || '',
        monthly_budget: profile.monthly_budget?.toString() || '',
      });
      setAvatarUrl(profile.avatar_url || null);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          age: formData.age ? parseInt(formData.age) : null,
          monthly_budget: formData.monthly_budget ? parseFloat(formData.monthly_budget) : null,
        })
        .eq('user_id', user?.id);

      if (error) throw error;

      await refetch();

      toast({
        title: 'Success!',
        description: 'Your settings have been updated.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCash = async () => {
    if (!cashFlowAmount || parseFloat(cashFlowAmount) <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid amount to add.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const currentBalance = profile?.available_balance || 0;
      const newBalance = Number(currentBalance) + parseFloat(cashFlowAmount);

      const { error } = await supabase
        .from('profiles')
        .update({ available_balance: newBalance })
        .eq('user_id', user?.id);

      if (error) throw error;

      await refetch();
      setCashFlowAmount('');

      toast({
        title: 'Cash Added!',
        description: `$${parseFloat(cashFlowAmount).toFixed(2)} has been added to your available balance.`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCash = async () => {
    if (!cashFlowAmount || parseFloat(cashFlowAmount) <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid amount to remove.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const currentBalance = profile?.available_balance || 0;
      const newBalance = Number(currentBalance) - parseFloat(cashFlowAmount);

      const { error } = await supabase
        .from('profiles')
        .update({ available_balance: newBalance })
        .eq('user_id', user?.id);

      if (error) throw error;

      await refetch();
      setCashFlowAmount('');

      toast({
        title: 'Cash Removed!',
        description: `$${parseFloat(cashFlowAmount).toFixed(2)} has been removed from your available balance.`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File',
        description: 'Please upload an image file.',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: 'Please upload an image smaller than 2MB.',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}/${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update profile with avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', user?.id);

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      await refetch();

      toast({
        title: 'Success!',
        description: 'Your profile picture has been updated.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to upload avatar',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div 
      className="min-h-screen pwa-safe-area"
      style={{
        backgroundImage: `url(${heroBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative z-10">
        <Navbar />
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button asChild variant="ghost" className="mb-6 text-foreground hover:bg-white/10">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>

          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-2xl text-foreground">
                <User className="h-6 w-6" />
                <span>Personal Settings</span>
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Manage your profile and budget preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Picture Section */}
              <div className="flex flex-col items-center space-y-4 pb-6 border-b border-white/10">
                <Avatar className="h-32 w-32">
                  <AvatarImage src={avatarUrl || undefined} alt="Profile picture" />
                  <AvatarFallback className="text-2xl bg-primary/20 text-foreground">
                    {formData.full_name ? formData.full_name.charAt(0).toUpperCase() : <User className="h-12 w-12" />}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-center space-y-2">
                  <Label htmlFor="avatar-upload" className="cursor-pointer">
                    <div className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-foreground transition-colors">
                      <Camera className="h-4 w-4" />
                      <span>{uploading ? 'Uploading...' : 'Change Picture'}</span>
                    </div>
                  </Label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  <p className="text-xs text-muted-foreground">Max size: 2MB</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-foreground">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="full_name"
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="pl-10 bg-white/10 border-white/20 text-foreground placeholder:text-muted-foreground"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age" className="text-foreground">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="bg-white/10 border-white/20 text-foreground placeholder:text-muted-foreground"
                    placeholder="Enter your age"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="monthly_budget" className="text-foreground">Monthly Budget Goal</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="monthly_budget"
                      type="number"
                      step="0.01"
                      value={formData.monthly_budget}
                      onChange={(e) => setFormData({ ...formData, monthly_budget: e.target.value })}
                      className="pl-10 bg-white/10 border-white/20 text-foreground placeholder:text-muted-foreground"
                      placeholder="0.00"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Set your target spending limit for each month
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="glass border-white/10 mt-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-foreground">
                <Wallet className="h-5 w-5" />
                <span>Cash Flow Management</span>
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Add or remove additional funds separate from your monthly budget goal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <Label className="text-muted-foreground text-sm">Current Available Balance</Label>
                <p className="text-3xl font-bold text-foreground mt-2">
                  ${(profile?.available_balance || 0).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  This is separate from your monthly budget goal
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cash_amount" className="text-foreground">Amount</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="cash_amount"
                      type="number"
                      step="0.01"
                      value={cashFlowAmount}
                      onChange={(e) => setCashFlowAmount(e.target.value)}
                      className="pl-10 bg-white/10 border-white/20 text-foreground placeholder:text-muted-foreground"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button
                    type="button"
                    onClick={handleAddCash}
                    disabled={loading || !cashFlowAmount}
                    className="w-full bg-income hover:bg-income/90"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Cash
                  </Button>
                  <Button
                    type="button"
                    onClick={handleRemoveCash}
                    disabled={loading || !cashFlowAmount}
                    variant="destructive"
                    className="w-full"
                  >
                    <Minus className="mr-2 h-4 w-4" />
                    Remove Cash
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10 mt-6">
            <CardHeader>
              <CardTitle className="text-foreground">Account Information</CardTitle>
              <CardDescription className="text-muted-foreground">
                Your account details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p className="text-foreground mt-1">{user?.email}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">User ID</Label>
                <p className="text-foreground text-xs mt-1 font-mono break-all">{user?.id}</p>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default Settings;
