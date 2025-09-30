import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { supabase } from '../../lib/supabase';
import { Card, StatCard } from '../../components/ui/Card';
import { Users, TrendingUp, DollarSign, MousePointer } from 'lucide-react';

const mockLineData = [
  { month: 'Jan', affiliates: 10, sales: 45 },
  { month: 'Feb', affiliates: 15, sales: 67 },
  { month: 'Mar', affiliates: 22, sales: 89 },
  { month: 'Apr', affiliates: 28, sales: 112 },
  { month: 'May', affiliates: 35, sales: 134 },
  { month: 'Jun', affiliates: 42, sales: 156 },
];

const mockPieData = [
  { name: 'Active', value: 75, color: '#10B981' },
  { name: 'Pending', value: 20, color: '#F59E0B' },
  { name: 'Suspended', value: 5, color: '#EF4444' },
];

export function Overview() {
  const [stats, setStats] = useState({
    totalAffiliates: 0,
    totalClicks: 0,
    totalSales: 0,
    totalCommission: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch affiliate count
      const { count: affiliateCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'affiliate');

      // Fetch sales data
      const { data: salesData } = await supabase
        .from('sales')
        .select('commission');

      // Fetch total clicks
      const { data: linksData } = await supabase
        .from('affiliate_links')
        .select('clicks');

      const totalSales = salesData?.length || 0;
      const totalCommission = salesData?.reduce((sum, sale) => sum + sale.commission, 0) || 0;
      const totalClicks = linksData?.reduce((sum, link) => sum + link.clicks, 0) || 0;

      setStats({
        totalAffiliates: affiliateCount || 0,
        totalClicks,
        totalSales,
        totalCommission,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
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
        <h1 className="text-3xl font-bold text-black mb-2">Admin Overview</h1>
        <p className="text-gray-600">Monitor your affiliate program performance</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Affiliates"
          value={stats.totalAffiliates}
          change="+12%"
          positive
          icon={<Users />}
        />
        <StatCard
          title="Total Clicks"
          value={stats.totalClicks.toLocaleString()}
          change="+8.5%"
          positive
          icon={<MousePointer />}
        />
        <StatCard
          title="Total Sales"
          value={stats.totalSales}
          change="+15.3%"
          positive
          icon={<TrendingUp />}
        />
        <StatCard
          title="Total Commission"
          value={formatCurrency(stats.totalCommission)}
          change="+22.1%"
          positive
          icon={<DollarSign />}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Chart */}
        <Card>
          <h3 className="text-lg font-semibold text-black mb-4">Growth Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockLineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#999" />
              <YAxis stroke="#999" />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="affiliates" 
                stroke="#FF4500" 
                strokeWidth={2}
                name="Affiliates"
              />
              <Line 
                type="monotone" 
                dataKey="sales" 
                stroke="#000000" 
                strokeWidth={2}
                name="Sales"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Affiliate Status Distribution */}
        <Card>
          <h3 className="text-lg font-semibold text-black mb-4">Affiliate Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={mockPieData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {mockPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <h3 className="text-lg font-semibold text-black mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { action: 'New affiliate registered', user: 'john@example.com', time: '2 hours ago' },
            { action: 'Sale confirmed', user: 'sarah@example.com', time: '4 hours ago' },
            { action: 'Payout processed', user: 'mike@example.com', time: '6 hours ago' },
            { action: 'New affiliate link generated', user: 'lisa@example.com', time: '8 hours ago' },
          ].map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{activity.action}</p>
                <p className="text-sm text-gray-600">{activity.user}</p>
              </div>
              <span className="text-sm text-gray-500">{activity.time}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}