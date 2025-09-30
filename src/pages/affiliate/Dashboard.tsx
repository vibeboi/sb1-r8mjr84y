import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import { supabase, Sale } from '../../lib/supabase';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DollarSign, MousePointer, TrendingUp, Clock } from 'lucide-react';

const mockChartData = [
  { name: 'Jan', sales: 4000 },
  { name: 'Feb', sales: 3000 },
  { name: 'Mar', sales: 5000 },
  { name: 'Apr', sales: 2780 },
  { name: 'May', sales: 1890 },
  { name: 'Jun', sales: 2390 },
];

export function Dashboard() {
  const { profile } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    totalClicks: 0,
    totalSales: 0,
    pendingCommission: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.id) {
      fetchSales();
      fetchStats();
    }
  }, [profile?.id]);

  const fetchSales = async () => {
    try {
      console.log('Fetching sales for user:', profile?.id);
      const { data, error } = await supabase
        .from('sales')
        .select('id, product_name, commission, status, created_at')
        .eq('affiliate_id', profile?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Sales fetch error:', error);
        throw error;
      }

      console.log('Sales fetched:', data);
      setSales(data || []);
    } catch (error: any) {
      console.error('Error fetching sales:', error);
      setError('Failed to load sales data');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      console.log('Fetching stats for user:', profile?.id);
      const { data: salesData, error: salesError } = await supabase
        .from('sales')
        .select('commission, status')
        .eq('affiliate_id', profile?.id);

      if (salesError) {
        console.error('Stats fetch error:', salesError);
        throw salesError;
      }

      const totalSales = salesData?.length || 0;
      const totalEarnings = salesData
        ?.filter(sale => sale.status === 'confirmed')
        .reduce((sum, sale) => sum + (sale.commission || 0), 0) || 0;
      
      const pendingCommission = salesData
        ?.filter(sale => sale.status === 'pending')
        .reduce((sum, sale) => sum + (sale.commission || 0), 0) || 0;

      setStats({
        totalEarnings,
        totalClicks: profile?.total_clicks || 0,
        totalSales,
        pendingCommission,
      });
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      setError('Failed to load stats data');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount / 100); // Assuming commission is in cents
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

  if (loading) {
    return <div className="py-4">Loading...</div>;
  }

  if (error) {
    return <div className="py-4 text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-black mb-2">Welcome back, {profile?.name}!</h1>
        <p className="text-gray-600">Here's your affiliate performance overview</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-gradient-to-r from-[#FF4500] to-[#FF6B35] text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Total Earnings</p>
              <p className="text-4xl font-bold mt-2">{formatCurrency(stats.totalEarnings)}</p>
              <p className="text-orange-100 mt-2">+12% from last month</p>
            </div>
            <div className="text-6xl text-orange-200">
              <DollarSign />
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Clicks"
          value={stats.totalClicks.toLocaleString()}
          change="+5.2%"
          positive
          icon={<MousePointer />}
        />
        <StatCard
          title="Total Sales"
          value={stats.totalSales}
          change="+12.5%"
          positive
          icon={<TrendingUp />}
        />
        <StatCard
          title="Pending Commission"
          value={formatCurrency(stats.pendingCommission)}
          icon={<Clock />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-black mb-4">Sales Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#999" />
              <YAxis stroke="#999" />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="sales" 
                stroke="#FF4500" 
                strokeWidth={3}
                dot={{ fill: '#FF4500', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-black mb-4">Recent Sales</h3>
          <div className="space-y-3">
            {sales.length > 0 ? (
              sales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{sale.product_name || 'Unknown Product'}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(sale.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-black">{formatCurrency(sale.commission)}</p>
                    {getStatusBadge(sale.status)}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No sales yet. Start promoting to see results!</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}