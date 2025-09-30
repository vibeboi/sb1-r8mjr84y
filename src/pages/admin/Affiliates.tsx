import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase, Profile } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Users, UserCheck, UserX } from 'lucide-react';

export function Affiliates() {
  const [affiliates, setAffiliates] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAffiliates();
  }, []);

  const fetchAffiliates = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'affiliate')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAffiliates(data || []);
    } catch (error) {
      console.error('Error fetching affiliates:', error);
    }
  };

  const updateAffiliateStatus = async (affiliateId: string, newStatus: 'active' | 'suspended') => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: newStatus })
        .eq('id', affiliateId);

      if (error) throw error;
      fetchAffiliates();
    } catch (error) {
      console.error('Error updating affiliate status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="success">Active</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'suspended':
        return <Badge variant="error">Suspended</Badge>;
      default:
        return <Badge variant="info">{status}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-black mb-2">Affiliate Management</h1>
        <p className="text-gray-600">Manage and monitor your affiliate partners</p>
      </motion.div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center space-x-3">
            <Users className="text-[#FF4500] text-2xl" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Affiliates</p>
              <p className="text-2xl font-bold text-black">{affiliates.length}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-3">
            <UserCheck className="text-green-600 text-2xl" />
            <div>
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-2xl font-bold text-green-600">
                {affiliates.filter(a => a.status === 'active').length}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-3">
            <UserX className="text-yellow-600 text-2xl" />
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {affiliates.filter(a => a.status === 'pending').length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Affiliates Table */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-black">All Affiliates</h2>
        </div>

        {affiliates.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Total Earnings</TableHead>
                <TableHead>Total Clicks</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {affiliates.map((affiliate) => (
                <TableRow key={affiliate.id}>
                  <TableCell className="font-medium">{affiliate.name}</TableCell>
                  <TableCell>{affiliate.email}</TableCell>
                  <TableCell className="font-medium text-[#FF4500]">
                    {formatCurrency(affiliate.total_earnings)}
                  </TableCell>
                  <TableCell>{affiliate.total_clicks.toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(affiliate.status)}</TableCell>
                  <TableCell>
                    {new Date(affiliate.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      {affiliate.status === 'pending' && (
                        <Button
                          size="sm"
                          onClick={() => updateAffiliateStatus(affiliate.id, 'active')}
                          disabled={loading}
                        >
                          Approve
                        </Button>
                      )}
                      {affiliate.status === 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateAffiliateStatus(affiliate.id, 'suspended')}
                          disabled={loading}
                        >
                          Suspend
                        </Button>
                      )}
                      {affiliate.status === 'suspended' && (
                        <Button
                          size="sm"
                          onClick={() => updateAffiliateStatus(affiliate.id, 'active')}
                          disabled={loading}
                        >
                          Activate
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No affiliates yet</h3>
            <p className="text-gray-600">
              Affiliates will appear here once they register
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}