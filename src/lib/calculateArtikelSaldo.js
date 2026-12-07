import { mergeCheckoutAsUttag, buildArtikelMap } from '@/lib/mergeCheckoutAsUttag';
import { groupArtiklarByStreckkod } from '@/lib/groupArtiklarByStreckkod';

// Lägger till grupp-index i en Map<nyckel, Set<gruppindex>>
function addToIndex(index, key, groupIdx) {
  let set = index.get(key);
  if (!set) {
    set = new Set();
    index.set(key, set);
  }
  set.add(groupIdx);
}

function collect(target, set) {
  if (set) set.forEach(i => target.add(i));
}

/**
 * Beräknar dynamiskt saldo per artikel-ID baserat på inköp − uttag.
 * Returnerar en Map: artikelId → saldo (number).
 *
 * Samma matchningsregler som tidigare, men varje inköp/uttagsrad gås igenom
 * en enda gång via uppslagstabeller i stället för en gång per artikelgrupp.
 */
export function buildArtikelSaldoMap(artiklar, inkop, uttag, checkout) {
  if (checkout && checkout.length > 0) {
    const aMap = buildArtikelMap(artiklar);
    uttag = mergeCheckoutAsUttag(uttag, checkout, aMap);
  }

  const groups = groupArtiklarByStreckkod(artiklar);

  // Bygg uppslagstabeller: benämning, streckkod och artikel-id → grupper
  const nameIndex = new Map();
  const codeIndex = new Map();
  const idIndex = new Map();

  groups.forEach((g, gi) => {
    const allStreckkoder = g.all_streckkoder || [g.streckkod];
    if (g.old_streckkod && !allStreckkoder.includes(g.old_streckkod)) {
      allStreckkoder.push(g.old_streckkod);
    }
    const allBenamningar = g.all_benamningar || [g.benamning?.toLowerCase()];

    allStreckkoder.forEach(s => addToIndex(codeIndex, s, gi));
    allBenamningar.forEach(b => addToIndex(nameIndex, b, gi));
    g.all_artikel_ids.forEach(id => addToIndex(idIndex, id, gi));
  });

  const totalInkoptPerGroup = new Array(groups.length).fill(0);
  const totalUttagPerGroup = new Array(groups.length).fill(0);

  // Inköp: matchar på artikel-id eller streckkod
  (inkop || []).forEach(i => {
    const matched = new Set();
    collect(matched, idIndex.get(i.artikel_id));
    collect(matched, codeIndex.get(i.artikel_id));
    matched.forEach(gi => { totalInkoptPerGroup[gi] = totalInkoptPerGroup[gi] + i.antal; });
  });

  // Uttag: matchar på benämning, streckkod eller artikel-id
  (uttag || []).forEach(u => {
    (u.artiklar || []).forEach(item => {
      const matched = new Set();
      if (item.benamning) {
        collect(matched, nameIndex.get(item.benamning.toLowerCase()));
        collect(matched, codeIndex.get(item.benamning));
      }
      collect(matched, idIndex.get(item.artikel_id));
      if (item.artikel_id) collect(matched, codeIndex.get(item.artikel_id));
      const antal = item.antal || 0;
      matched.forEach(gi => { totalUttagPerGroup[gi] += antal; });
    });
  });

  const saldoMap = new Map();
  groups.forEach((g, gi) => {
    const totalInkopt = totalInkoptPerGroup[gi];
    const inkoptToUse = totalInkopt > 0 ? totalInkopt : g.total_antal_inkopta;
    const saldo = Math.max(0, inkoptToUse - totalUttagPerGroup[gi]);
    g.all_artikel_ids.forEach(id => saldoMap.set(id, saldo));
  });

  return saldoMap;
}
