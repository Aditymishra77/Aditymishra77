'use client';

import { useState, useEffect } from 'react';
import LeadTable, { Lead } from './LeadTable';
import { RefreshCw, Users, MailCheck, Share2, Target } from 'lucide-react';

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [socialPost, setSocialPost] = useState('');
  const [loadingSocial, setLoadingSocial] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads);
      }
    } catch (err) {
      console.error('Failed to fetch leads', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/sync', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        await fetchLeads();
      }
    } catch (err) {
      console.error('Failed to sync leads', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const generateSocialPost = async () => {
    setLoadingSocial(true);
    try {
      const res = await fetch('/api/social');
      const data = await res.json();
      if (data.success) {
        setSocialPost(data.post);
      }
    } catch (err) {
      console.error('Failed to generate post', err);
    } finally {
      setLoadingSocial(false);
    }
  };

  const newLeadsCount = leads.filter(l => l.status === 'New').length;
  const contactedLeadsCount = leads.filter(l => l.status === 'Contacted').length;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Ginger Industries</h1>
          <p className="text-gray-500 mt-1">Automated Lead CRM & Follow-up AI</p>
        </div>
        <button
          onClick={handleSync}
          disabled={isSyncing}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
        >
          <RefreshCw className={`${isSyncing ? 'animate-spin' : ''} h-4 w-4`} />
          {isSyncing ? 'Syncing Gmail...' : 'Sync New Leads'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Leads</p>
            <p className="text-2xl font-bold text-gray-900">{leads.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">New Opportunities</p>
            <p className="text-2xl font-bold text-gray-900">{newLeadsCount}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <MailCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Contacted</p>
            <p className="text-2xl font-bold text-gray-900">{contactedLeadsCount}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Table */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Inquiries</h2>
          <LeadTable leads={leads} isLoading={isLoading} onUpdate={fetchLeads} />
        </div>

        {/* Sidebar / Social Gen */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Daily Social Growth</h2>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <p className="text-sm text-gray-600">Generate your daily LinkedIn post using AI to stay active and attract more leads.</p>

            <button
              onClick={generateSocialPost}
              disabled={loadingSocial}
              className="w-full flex justify-center items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              {loadingSocial ? <RefreshCw className="animate-spin h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              Generate LinkedIn Post
            </button>

            {socialPost && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-100 text-sm whitespace-pre-wrap font-sans text-gray-800">
                {socialPost}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
