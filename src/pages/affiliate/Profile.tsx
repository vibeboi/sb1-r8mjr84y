import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { User, Mail, CreditCard, Shield } from 'lucide-react';

interface ProfileFormData {
  name: string;
  account_number: string;
}

export function Profile() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    defaultValues: {
      name: profile?.name || '',
      account_number: profile?.account_number || '',
    },
  });

  const onSubmit = async (data: ProfileFormData) => {
    if (!profile) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: data.name,
          account_number: data.account_number,
        })
        .eq('id', profile.id);

      if (error) throw error;
      setSuccess('Profile updated successfully!');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-black mb-2">Profile Settings</h1>
        <p className="text-gray-600">Manage your account information and payout details</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Info */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center space-x-2 mb-6">
              <User className="text-[#FF4500] text-xl" />
              <h2 className="text-xl font-semibold text-black">Personal Information</h2>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                error={errors.name?.message}
                {...register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters',
                  },
                })}
              />

              <Input
                label="Email Address"
                value={profile.email}
                disabled
                className="bg-gray-50"
              />

              <Input
                label="Account Number (for payouts)"
                placeholder="Enter your bank account or payment details"
                error={errors.account_number?.message}
                {...register('account_number', {
                  required: 'Account number is required for payouts',
                })}
              />

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-600 text-sm">
                  {success}
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Profile'}
              </Button>
            </form>
          </Card>
        </div>

        {/* Account Status */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center space-x-2 mb-4">
              <Shield className="text-[#FF4500] text-xl" />
              <h3 className="text-lg font-semibold text-black">Account Status</h3>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  profile.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : profile.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Role:</span>
                <span className="capitalize font-medium">{profile.role}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Member Since:</span>
                <span className="font-medium">
                  {new Date(profile.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center space-x-2 mb-4">
              <CreditCard className="text-[#FF4500] text-xl" />
              <h3 className="text-lg font-semibold text-black">Payout Info</h3>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Earnings:</span>
                <span className="font-bold text-[#FF4500]">
                  ${profile.total_earnings.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Clicks:</span>
                <span className="font-medium">{profile.total_clicks}</span>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                Payouts are processed manually. Make sure your account number is correct.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}