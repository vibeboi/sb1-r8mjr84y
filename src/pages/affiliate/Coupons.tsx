import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { supabase, Coupon } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Ticket, Percent } from 'lucide-react';

export function Coupons() {
  const { profile } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    if (profile) {
      fetchCoupons();
    }
  }, [profile]);

  const fetchCoupons = async () => {
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('affiliate_id', profile?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCoupons(data || []);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-black mb-2">My Coupons</h1>
        <p className="text-gray-600">Track your affiliate coupon codes and usage</p>
      </motion.div>

      {coupons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <motion.div
              key={coupon.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -4 }}
            >
              <Card className="relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-[#FF4500] rounded-bl-full flex items-start justify-end p-2">
                  <Percent className="w-4 h-4 text-white" />
                </div>
                
                <div className="pt-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Ticket className="w-5 h-5 text-[#FF4500]" />
                    <span className="font-medium text-gray-900">Coupon Code</span>
                  </div>
                  
                  <div className="mb-4">
                    <code className="text-xl font-bold text-[#FF4500] bg-gray-100 px-3 py-2 rounded-lg">
                      {coupon.code}
                    </code>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Discount:</span>
                      <span className="font-medium">{coupon.discount_percent}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Uses:</span>
                      <span className="font-medium">
                        {coupon.usage_count}
                        {coupon.max_uses ? `/${coupon.max_uses}` : ''}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="font-medium">
                        {new Date(coupon.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <Badge variant={coupon.usage_count > 0 ? 'success' : 'info'}>
                      {coupon.usage_count > 0 ? 'Active' : 'Unused'}
                    </Badge>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card>
          <div className="text-center py-12">
            <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No coupons available</h3>
            <p className="text-gray-600">
              Contact your affiliate manager to get coupon codes assigned to you
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}