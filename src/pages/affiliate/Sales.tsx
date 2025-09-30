import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import { supabase, Sale } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { TrendingUp, DollarSign } from 'lucide-react';

const mockChartData = [
  { month: 'Jan', sales: 12, commission: 240 },
  { month: 'Feb', sales: 8, commission: 160 },
  { month: 'Mar', sales: 15, commission: 300 },
  { month: 'Apr', sales: 22, commission: 440 },
  { month: 'May', sales: 18, commission: 360 },
  { month: 'Jun', sales: 25, commission: 500 },
];

export function Sales() {
  const { profile } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [totalStats, setTotalStats] = useState({
    totalSales: 0,
    totalCommission: 0,
    confirmedCommission: 0,
    pendingCommission: 0,
  });

  useEffect(() => {
    if (profile) {
      fetchSales();
    }
  }, [profile]);

  const fetchSales = async () => {
    try {
      const { data, error } = await supabase
        .from('sales')
        .select('*')
        .eq('affiliate_id', profile?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSales(data || []);

      // Calculate stats
      const totalSales = data?.length || 0;
      const totalCommission = data?.reduce((sum, sale) => sum + sale.commission, 0) || 0;
      const confirmedCommission = data
        ?.filter(sale => sale.status === 'confirmed')
        .reduce((sum, sale) => sum + sale.commission, 0) || 0;
      const pendingCommission = data
        ?.filter(sale => sale.status === 'pending')
        .reduce((sum, sale) => sum + sale.commission, 0) || 0;

      setTotalStats({
        totalSales,
        totalCommission,
        confirmedCommission,
        pendingCommission,
      });
    } catch (error) {
      console.error('Error fetching sales:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="success">Confirmed</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'cancelled':
        return <Badge variant="error">Cancelled</Badge>;
      default:
        return <Badge variant="info">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-black mb-2">Sales Overview</h1>
        <p className="text-gray-600">Track your sales performance and commissions</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-black">{totalStats.totalSales}</p>
            </div>
            <TrendingUp className="text-[#FF4500] text-2xl" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Commission</p>
              <p className="text-2xl font-bold text-black">{formatCurrency(totalStats.totalCommission)}</p>
            </div>
            <DollarSign className="text-[#FF4500] text-2xl" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Confirmed</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalStats.confirmedCommission)}</p>
            </div>
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{formatCurrency(totalStats.pendingCommission)}</p>
            </div>
            <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
          </div>
        </Card>
      </div>

      {/* Sales Chart */}
      <Card>
        <h3 className="text-lg font-semibold text-black mb-4">Monthly Sales Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={mockChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" stroke="#999" />
            <YAxis stroke="#999" />
            <Tooltip />
            <Bar dataKey="commission" fill="#FF4500" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Sales Table */}
      <Card>
        <h3 className="text-lg font-semibold text-black mb-4">All Sales</h3>
        {sales.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-medium">{sale.product_name}</TableCell>
                  <TableCell>{formatCurrency(sale.amount)}</TableCell>
                  <TableCell className="font-medium text-[#FF4500]">
                    {formatCurrency(sale.commission)}
                  </TableCell>
                  <TableCell>{getStatusBadge(sale.status)}</TableCell>
                  <TableCell>
                    {new Date(sale.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sales yet</h3>
            <p className="text-gray-600">
              Start promoting your affiliate links to generate sales
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}