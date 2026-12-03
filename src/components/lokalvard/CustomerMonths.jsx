import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

export default function CustomerMonths({ cust, view, billedMap, selectedKeys, toggleKey, onUnmark }) {
  if (!cust.months?.length) return null;
  return (
    <div className="px-4 pb-3 flex flex-wrap gap-2 border-t border-gray-50 dark:border-gray-800 pt-2">
      {cust.months.map((m) => {
        const key = `${cust.kund_id}|${m}`;
        const billed = billedMap[key];
        if (view === 'fakturerat' && billed) {
          return (
            <Badge key={m} variant="outline" className="gap-2 py-1 text-xs bg-green-50 border-green-200 text-green-800">
              {m} · {billed.faktureringsdatum}{billed.fakturanummer ? ` · #${billed.fakturanummer}` : ''}
              <button onClick={() => onUnmark(billed)} title="Ta bort markering" className="hover:text-red-600">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          );
        }
        return (
          <label key={m} className="flex items-center gap-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
            <Checkbox checked={selectedKeys.includes(key)} onCheckedChange={() => toggleKey(key)} />
            {m}
          </label>
        );
      })}
    </div>
  );
}