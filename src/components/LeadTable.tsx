'use client';

import React, { useState } from 'react';
import { Mail, MessageCircle, RefreshCw, CalendarDays, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export interface Lead {
  id: string;
  receivedAt: string;
  buyerName: string;
  email: string;
  phone: string;
  location: string;
  requirement: string;
  source: string;
  status: string;
  followUpDate: string;
}

export default function LeadTable({ leads, isLoading, onUpdate }: { leads: Lead[], isLoading: boolean, onUpdate?: () => void }) {
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [updatingFor, setUpdatingFor] = useState<string | null>(null);
  const [aiReplies, setAiReplies] = useState<{ [key: string]: string }>({});

  const handleGenerateReply = async (lead: Lead) => {
    setGeneratingFor(lead.id);
    try {
      const res = await fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requirement: lead.requirement, buyerName: lead.buyerName }),
      });
      const data = await res.json();
      if (data.success) {
        setAiReplies((prev) => ({ ...prev, [lead.id]: data.reply }));
      }
    } catch (err) {
      console.error("Failed to generate reply", err);
    } finally {
      setGeneratingFor(null);
    }
  };

  const handleMarkContacted = async (lead: Lead) => {
    setUpdatingFor(lead.id);
    try {
       const res = await fetch('/api/leads/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: lead.id, status: 'Contacted' })
       });
       if (res.ok && onUpdate) {
         onUpdate();
       }
    } catch (err) {
      console.error("Failed to update lead", err);
    } finally {
      setUpdatingFor(null);
    }
  };

  const getWhatsAppLink = (phone: string, text: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64 border rounded-xl bg-white shadow-sm">
        <RefreshCw className="animate-spin text-gray-400 h-8 w-8" />
      </div>
    );
  }

  if (!leads || leads.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-64 border rounded-xl bg-white shadow-sm text-gray-500">
        <Mail className="h-10 w-10 mb-4 text-gray-300" />
        <p>No leads found. Sync to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-gray-200 rounded-xl bg-white shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-600">
            <th className="p-4 font-medium">Buyer Details</th>
            <th className="p-4 font-medium">Requirement</th>
            <th className="p-4 font-medium">Status & Follow-up</th>
            <th className="p-4 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {leads.map((lead) => (
            <React.Fragment key={lead.id}>
              <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="p-4 align-top">
                  <div className="font-semibold text-gray-900">{lead.buyerName}</div>
                  <div className="text-gray-500 text-xs mt-1">{lead.location}</div>
                  <div className="text-gray-600 mt-2 flex flex-col gap-1 text-xs">
                    <span className="flex items-center gap-2"><Mail size={12}/> {lead.email}</span>
                    <span className="flex items-center gap-2"><MessageCircle size={12}/> {lead.phone}</span>
                  </div>
                </td>
                <td className="p-4 align-top max-w-xs text-gray-700">
                  <p className="line-clamp-3">{lead.requirement}</p>
                  <span className="inline-block mt-2 px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium border border-blue-100">
                    {lead.source}
                  </span>
                </td>
                <td className="p-4 align-top">
                  <div className="flex flex-col gap-2">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium w-fit border ${
                      lead.status === 'New' ? 'bg-green-50 text-green-700 border-green-200' :
                      lead.status === 'Contacted' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-gray-100 text-gray-700 border-gray-200'
                    }`}>
                      {lead.status}
                    </span>
                    {lead.followUpDate && (
                      <span className="flex items-center gap-1 text-xs text-amber-600 mt-1 font-medium bg-amber-50 px-2 py-1 rounded w-fit border border-amber-100">
                        <CalendarDays size={12}/>
                        {format(new Date(lead.followUpDate), 'MMM dd, yyyy')}
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-4 align-top">
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleGenerateReply(lead)}
                      disabled={generatingFor === lead.id}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 text-white rounded-md text-xs font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors w-full justify-center"
                    >
                      {generatingFor === lead.id ? <RefreshCw className="animate-spin h-3 w-3" /> : 'AI Reply'}
                    </button>
                    {lead.status === 'New' && (
                       <button
                         onClick={() => handleMarkContacted(lead)}
                         disabled={updatingFor === lead.id}
                         className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-md text-xs font-medium hover:bg-green-100 disabled:opacity-50 transition-colors w-full justify-center"
                       >
                         {updatingFor === lead.id ? <RefreshCw className="animate-spin h-3 w-3" /> : <CheckCircle2 size={14}/>}
                         Mark Contacted
                       </button>
                    )}
                  </div>
                </td>
              </tr>
              {aiReplies[lead.id] && (
                <tr className="bg-indigo-50/50 border-b border-gray-200">
                  <td colSpan={4} className="p-4">
                    <div className="bg-white border border-indigo-100 rounded-lg p-4 text-sm text-gray-800 shadow-sm relative">
                      <div className="absolute top-0 right-0 p-2 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-bl-lg rounded-tr-lg border-b border-l border-indigo-100">
                        ✨ AI Suggested Reply
                      </div>
                      <p className="whitespace-pre-wrap mt-2 font-mono text-xs text-gray-700">{aiReplies[lead.id]}</p>
                      <div className="flex gap-3 mt-4">
                        <a
                          href={getWhatsAppLink(lead.phone, aiReplies[lead.id])}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium hover:bg-green-700 transition-colors"
                        >
                          <MessageCircle size={14}/> Send WhatsApp
                        </a>
                        <a
                          href={`mailto:${lead.email}?subject=Regarding your requirement&body=${encodeURIComponent(aiReplies[lead.id])}`}
                          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700 transition-colors"
                        >
                          <Mail size={14}/> Send Email
                        </a>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
