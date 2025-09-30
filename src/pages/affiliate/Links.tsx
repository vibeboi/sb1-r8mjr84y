import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { supabase, AffiliateLink } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/Table';
import { Link, Copy, TrendingUp } from 'lucide-react';

export function Links() {
  const { profile } = useAuth();
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [newProductLink, setNewProductLink] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchLinks();
    }
  }, [profile]);

  const fetchLinks = async () => {
    try {
      const { data, error } = await supabase
        .from('affiliate_links')
        .select('*')
        .eq('user_id', profile?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLinks(data || []);
    } catch (error) {
      console.error('Error fetching links:', error);
    }
  };

  const generateAffiliateLink = async () => {
    if (!newProductLink.trim() || !profile) return;

    setLoading(true);
    try {
      const affiliateCode = `${profile.id.slice(0, 8)}_${Date.now()}`;
      const affiliateUrl = `${newProductLink}?ref=${affiliateCode}`;

      const { error } = await supabase
        .from('affiliate_links')
        .insert({
          user_id: profile.id,
          product_link: newProductLink,
          affiliate_code: affiliateCode,
        });

      if (error) throw error;

      setNewProductLink('');
      fetchLinks();
    } catch (error) {
      console.error('Error generating affiliate link:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const getAffiliateUrl = (link: AffiliateLink) => {
    return `${link.product_link}?ref=${link.affiliate_code}`;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-black mb-2">Affiliate Links</h1>
        <p className="text-gray-600">Generate and manage your affiliate links</p>
      </motion.div>

      {/* Link Generator */}
      <Card>
        <div className="flex items-center space-x-2 mb-4">
          <Link className="text-[#FF4500] text-xl" />
          <h2 className="text-xl font-semibold text-black">Generate New Link</h2>
        </div>
        
        <div className="flex space-x-4">
          <div className="flex-1">
            <Input
              placeholder="Paste Gacom product link here..."
              value={newProductLink}
              onChange={(e) => setNewProductLink(e.target.value)}
            />
          </div>
          <Button
            onClick={generateAffiliateLink}
            disabled={loading || !newProductLink.trim()}
          >
            {loading ? 'Generating...' : 'Generate Link'}
          </Button>
        </div>
      </Card>

      {/* Links Table */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-black">My Affiliate Links</h2>
          <div className="text-sm text-gray-600">
            Total: {links.length} links
          </div>
        </div>

        {links.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Original Product</TableHead>
                <TableHead>Affiliate Code</TableHead>
                <TableHead>Clicks</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {links.map((link) => (
                <TableRow key={link.id}>
                  <TableCell>
                    <div className="max-w-xs truncate">
                      {link.product_link}
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="px-2 py-1 bg-gray-100 rounded text-xs">
                      {link.affiliate_code}
                    </code>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-4 h-4 text-[#FF4500]" />
                      <span>{link.clicks}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(link.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(getAffiliateUrl(link))}
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      Copy
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-12">
            <Link className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No affiliate links yet</h3>
            <p className="text-gray-600 mb-4">
              Generate your first affiliate link to start earning commissions
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}