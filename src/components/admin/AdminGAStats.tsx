import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface GAData {
  today: { visitors: number; views: number; sessions: number };
  last7Days: { visitors: number; views: number; sessions: number };
  last30Days: { visitors: number; views: number; sessions: number };
  chartData: Array<{ date: string; visitors: number; views: number; sessions: number }>;
  isMock?: boolean;
}

export function AdminGAStats() {
  const [data, setData] = useState<GAData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGAData = async () => {
      // Abort if fetch takes longer than 5 seconds — show mock data instead
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      try {
        const res = await fetch('/api/analytics/summary', { signal: controller.signal });
        clearTimeout(timeout);
        const json = await res.json();

        if (!res.ok) {
          // If missing config or error, provide mock data for preview
          console.warn('GA API Error:', json.error, '- using mock data instead');
          setData(generateMockData());
          return;
        }

        setData(json);
      } catch (err: any) {
        clearTimeout(timeout);
        if (err.name === 'AbortError') {
          console.warn('GA fetch timed out — using mock data');
        } else {
          console.error('Fetch error:', err);
        }
        setData(generateMockData());
      } finally {
        setLoading(false);
      }
    };

    fetchGAData();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-[400px] bg-slate-50 border border-slate-100 rounded-2xl animate-pulse flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-4xl text-slate-300 animate-bounce">analytics</span>
          <p className="text-sm font-medium text-slate-400">Memuat data analitik...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="w-full bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-slate-200 overflow-hidden mb-8">
      {data.isMock && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center gap-2 text-amber-800 text-sm">
          <span className="material-symbols-outlined text-[18px]">warning</span>
          <p>
            <strong>Mode Simulasi:</strong> Google Analytics belum dikonfigurasi (`GA_PROPERTY_ID` atau Service Account kosong). Menampilkan data tiruan.
          </p>
        </div>
      )}

      <div className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-600">monitoring</span>
              Statistik Pengunjung
            </h2>
            <p className="text-sm text-slate-500 mt-1">Data trafik website dari Google Analytics</p>
          </div>
          <div className="flex gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              Live Tracking
            </span>
          </div>
        </div>

        {/* 4 Cards Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <span className="material-symbols-outlined text-[18px]">group</span>
              <span className="text-xs font-bold uppercase tracking-wider">Pengunjung Hari Ini</span>
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{data.today.visitors.toLocaleString('id-ID')}</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              <span className="text-xs font-bold uppercase tracking-wider">Tayangan Hari Ini</span>
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{data.today.views.toLocaleString('id-ID')}</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <span className="material-symbols-outlined text-[18px]">ads_click</span>
              <span className="text-xs font-bold uppercase tracking-wider">Sesi (Hari Ini)</span>
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{data.today.sessions.toLocaleString('id-ID')}</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 bg-blue-50/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-blue-600 mb-2">
                <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                <span className="text-xs font-bold uppercase tracking-wider">Total (30 Hari)</span>
              </div>
              <p className="text-2xl font-extrabold text-blue-900">{data.last30Days.visitors.toLocaleString('id-ID')} <span className="text-sm font-semibold text-blue-600/70">User</span></p>
            </div>
            <p className="text-xs text-blue-600 font-medium mt-1">Sesi: {data.last30Days.sessions.toLocaleString('id-ID')}</p>
          </div>
        </div>

        {/* Line Chart */}
        <div className="w-full h-[350px] mt-4">
          <h3 className="text-sm font-bold text-slate-700 mb-4 px-2">Tren Trafik (7 Hari Terakhir)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12 }}
                dx={-10}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                itemStyle={{ fontSize: '13px', fontWeight: 600 }}
                labelStyle={{ color: '#64748b', fontSize: '12px', marginBottom: '4px' }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }} />
              <Line 
                type="monotone" 
                name="Pengunjung (Users)" 
                dataKey="visitors" 
                stroke="#2563eb" 
                strokeWidth={3} 
                dot={{ r: 4, strokeWidth: 2 }} 
                activeDot={{ r: 6 }} 
              />
              <Line 
                type="monotone" 
                name="Sesi (Sessions)" 
                dataKey="sessions" 
                stroke="#0ea5e9" 
                strokeWidth={3} 
                dot={{ r: 4, strokeWidth: 2 }} 
              />
              <Line 
                type="monotone" 
                name="Tayangan (Views)" 
                dataKey="views" 
                stroke="#64748b" 
                strokeWidth={2} 
                strokeDasharray="5 5" 
                dot={false} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// Fallback mock generator
function generateMockData(): GAData {
  const chartData = [];
  let tVis = 0, tViews = 0, tSess = 0;
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const vis = Math.floor(Math.random() * 50) + 120;
    const sess = Math.floor(vis * 1.2);
    const views = Math.floor(sess * 2.5);
    
    tVis += vis;
    tSess += sess;
    tViews += views;
    
    chartData.push({
      date: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      visitors: vis,
      sessions: sess,
      views: views,
    });
  }

  return {
    isMock: true,
    today: {
      visitors: chartData[6].visitors,
      sessions: chartData[6].sessions,
      views: chartData[6].views,
    },
    last7Days: {
      visitors: tVis,
      sessions: tSess,
      views: tViews,
    },
    last30Days: {
      visitors: tVis * 4,
      sessions: tSess * 4,
      views: tViews * 4,
    },
    chartData
  };
}
