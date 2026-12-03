import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

export default function FaktureraMarkeraDialog({ open, onOpenChange, count, saving, onConfirm }) {
  const [datum, setDatum] = useState(new Date().toISOString().slice(0, 10));
  const [nummer, setNummer] = useState('');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-16px)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Markera {count} kundmånader som fakturerade</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Faktureringsdatum</Label>
            <Input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
          </div>
          <div>
            <Label>Fakturanummer (valfritt)</Label>
            <Input value={nummer} onChange={(e) => setNummer(e.target.value)} placeholder="t.ex. 10234" />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Avbryt</Button>
            <Button
              disabled={!datum || saving}
              onClick={() => onConfirm({ faktureringsdatum: datum, fakturanummer: nummer.trim() || null })}
              className="bg-[#8B1E1E] hover:bg-[#7a1919]"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Markera som fakturerade
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}