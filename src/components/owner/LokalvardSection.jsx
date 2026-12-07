import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SprayCan, ArrowRight, AlertTriangle, TrendingUp } from 'lucide-react';
import { calculateLokalvardLagerValue } from '@/lib/lokalvardLagerUtils';
import { groupArtiklarByStreckkod } from '@/lib/groupArtiklarByStreckkod';
import { mergeCheckoutAsUttag, buildArtikelMap } from '@/lib/mergeCheckoutAsUttag';

export default function LokalvardSection() {
  const { data: articles = [] } = useQuery({
    queryKey: ['ownerLokalvardArticles'],
    queryFn: () => base44.entities.LokalvardsArtikel.list('-updated_date', 10000).then(r => r.filter(a => !a.is_deleted)),
  });

  const { data: requests = [] } = useQuery({
    queryKey: ['ownerLokalvardRequests'],
    queryFn: () => base44.entities.LokalvardArtikelRequest.list('-request_date', 50),
  });

  const { data: uttag = [] } = useQuery({
    queryKey: ['ownerUttag'],
    queryFn: () => base44.entities.Uttag.list(null, 100000).then(r => Array.isArray(r) ? r : []),
  });

  const { data: inkop = [] } = useQuery({
    queryKey: ['ownerInkop'],
    queryFn: () => base44.entities.LokalvardInköp?.list ? base44.entities.LokalvardInköp.list(null, 100000) : Promise.resolve([]),
  });

  const { data: checkout = [] } = useQuery({
    queryKey: ['ownerCheckout'],
    queryFn: () => base44.entities.LokalvardCheckout?.list
      ? base44.entities.LokalvardCheckout.list(null, 100000).catch(() => [])
      : Promise.resolve([]),
  });

  const [usagePeriod, setUsagePeriod] = useState('all');
  const pendingRequests = requests.filter(r => r.status === 'pending').length;
  const totalLagerValue = calculateLokalvardLagerValue(articles, uttag, inkop, checkout);

  // Use same grouping logic as LokalvardLager page for consistent article count
  const { groups, mergedUttag } = React.useMemo(() => {
    if (articles.length === 0) return { groups: [], mergedUttag: [] };
    const aMap = buildArtikelMap(articles);
    const merged = mergeCheckoutAsUttag(uttag, checkout, aMap);
    const g = groupArtiklarByStreckkod(articles);
    return { groups: g, mergedUttag: merged };
  }, [articles, uttag, checkout]);

  const calculateSaldo = (aggregatedArtikel) => {
    const allStreckkoder = aggregatedArtikel.all_streckkoder || [aggregatedArtikel.streckkod];
    if (aggregatedArtikel.old_streckkod && !allStreckkoder.includes(aggregatedArtikel.old_streckkod)) {
      allStreckkoder.push(aggregatedArtikel.old_streckkod);
    }
    const allBenamningar = aggregatedArtikel.all_benamningar || [aggregatedArtikel.benamning?.toLowerCase()];
    const matchingInkop = inkop.filter(i =>
      aggregatedArtikel.all_artikel_ids.includes(i.artikel_id) ||
      allStreckkoder.includes(i.artikel_id)
    );
    const totalInkopt = matchingInkop.reduce((sum, i) => sum + i.antal, 0);
    const inkoptToUse = totalInkopt > 0 ? totalInkopt : aggregatedArtikel.total_antal_inkopta;
    const totalUttagVal = mergedUttag.reduce((sum, u) => {
      const items = u.artiklar?.filter(item => {
        if (item.benamning && allBenamningar.includes(item.benamning.toLowerCase())) return true;
        if (item.benamning && allStreckkoder.includes(item.benamning)) return true;
        if (aggregatedArtikel.all_artikel_ids.includes(item.artikel_id)) return true;
        if (item.artikel_id && allStreckkoder.includes(item.artikel_id)) return true;
        return false;
      }) || [];
      return sum + items.reduce((s, i) => s + (i.antal || 0), 0);
    }, 0);
    return inkoptToUse - totalUttagVal;
  };

  const activeArticles = articles.filter(a => !a.utgaende);
  const articlesInStock = groups.filter(g => calculateSaldo(g) > 0);

  // Uttag this month
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const uttagThisMonth = uttag.filter(u => u.manad === currentMonth);
  const monthCost = uttagThisMonth.reduce((sum, u) => sum + (u.total_kostnad || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <SprayCan className="w-4 h-4 text-emerald-600" />
          </div>
          Lokalvård
        </h2>
        <Link to="/Lokalvard/Lager">
          <Button variant="ghost" size="sm" className="text-[#8B1E1E]">Visa alla <ArrowRight className="w-3 h-3 ml-1" /></Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Artiklar i lager</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{articlesInStock.length}</p>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">Aktiva: {activeArticles.length} · Totalt: {articles.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Lagervärde</p>
          <p className="text-2xl font-bold text-[#8B1E1E]">{totalLagerValue.toLocaleString('sv-SE')} kr</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Kostnad denna månad</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{monthCost.toLocaleString('sv-SE')} kr</p>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">Summa av alla uttag till kunder under {new Date().toLocaleString('sv-SE', { month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Väntande begäran</p>
          <p className="text-2xl font-bold text-amber-600">{pendingRequests}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Most used articles */}
        {(() => {
          const usagePeriodLabel = usagePeriod === 'month'
            ? now.toLocaleString('sv-SE', { month: 'long', year: 'numeric' })
            : 'Alla perioder';

          const filteredUttag = usagePeriod === 'month' ? uttag.filter(u => u.manad === currentMonth) : uttag;
          const filteredCheckout = usagePeriod === 'month'
            ? checkout.filter(c => c.checked_out_date && c.checked_out_date.startsWith(currentMonth))
            : checkout;

          const articleUsage = {};
          const allUttag = [...filteredUttag, ...filteredCheckout.map(c => ({ artiklar: c.checked_out_items?.map(ci => ({ artikel_id: ci.item_id, benamning: ci.name, antal: ci.scanned_quantity || ci.quantity || 0 })) || [] }))];
          allUttag.forEach(u => {
            (u.artiklar || []).forEach(a => {
              const id = a.artikel_id;
              if (!id) return;
              if (!articleUsage[id]) articleUsage[id] = { name: a.benamning || '', total: 0 };
              articleUsage[id].total += (a.antal || 0);
            });
          });
          articles.forEach(a => { if (articleUsage[a.id] && a.benamning) articleUsage[a.id].name = a.benamning; });
          const top = Object.values(articleUsage).filter(a => a.total > 0).sort((a, b) => b.total - a.total).slice(0, 7);
          const maxVal = top[0]?.total || 1;

          return (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  Mest använda artiklar
                </h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => setUsagePeriod('month')}
                    className={`text-[10px] px-2 py-1 rounded-md font-medium transition-colors ${usagePeriod === 'month' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                  >
                    Denna månad
                  </button>
                  <button
                    onClick={() => setUsagePeriod('all')}
                    className={`text-[10px] px-2 py-1 rounded-md font-medium transition-colors ${usagePeriod === 'all' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                  >
                    Totalt
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-3">{usagePeriodLabel}</p>
              {top.length === 0
                ? <p className="text-sm text-gray-400">Ingen uttagsdata ännu</p>
                : (
                  <div className="space-y-2">
                    {top.map((item, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-[70%]">{item.name}</span>
                          <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{item.total} st</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                          <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${(item.total / maxVal) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          );
        })()}


        {/* Recent requests */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3 text-sm">Begärningar</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Väntande</span>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{pendingRequests}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Godkända</span>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{requests.filter(r => r.status === 'approved').length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Slutförda</span>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{requests.filter(r => r.status === 'completed').length}</span>
            </div>
          </div>
          <Link to="/Lokalvard/BegaranAttGodkanna" className="mt-3 block">
            <Button variant="outline" size="sm" className="w-full text-xs">Hantera begärningar <ArrowRight className="w-3 h-3 ml-1" /></Button>
          </Link>
        </div>
      </div>
    </div>
  );
}