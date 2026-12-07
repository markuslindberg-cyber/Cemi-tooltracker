import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// Fetches live counts from all entities for the Knowledge Graph
export function useKnowledgeGraphStats() {
  return useQuery({
    queryKey: ['knowledgeGraphStats'],
    queryFn: async () => {
      // Antal räknas på servern (count) i stället för att hämta alla poster.
      // Endast listor som behövs för fördelningar hämtas, med bara de fält som används.
      const notDeleted = { is_deleted: { $ne: true } };
      const [
        locations, teamMembers, loanRequests, workwearRequests,
        toolsCount, handToolsCount, arbetskladerCount, lokalvardsArtiklarCount,
        lokalvardRequestsCount, uttagCount, inkopCount, checkoutsCount,
        inventorySessionsCount, inventoryReportsCount, serviceRecordsCount,
        huvudmaskinerCount, categoriesCount, kunderCount, toolLogsCount,
        materialLagerCount, transfersCount, checkoutReportsCount,
      ] = await Promise.all([
        base44.entities.Location.list(null, 5000, 0, ['is_active', 'type']),
        base44.entities.TeamMember.list(null, 5000, 0, ['is_active', 'role']),
        base44.entities.LoanRequest.list(null, 10000, 0, ['status']),
        base44.entities.WorkwearRequest.list(null, 10000, 0, ['status']),
        base44.entities.Tool.count(notDeleted),
        base44.entities.HandTool.count(notDeleted),
        base44.entities.ArbetskläderUtrustning.count(notDeleted),
        base44.entities.LokalvardsArtikel.count(notDeleted),
        base44.entities.LokalvardArtikelRequest.count(),
        base44.entities.Uttag.count(),
        base44.entities.LokalvardInköp.count(),
        base44.entities.LokalvardCheckout.count(),
        base44.entities.InventorySession.count(),
        base44.entities.InventoryReport.count(),
        base44.entities.ServiceRecord.count(),
        base44.entities.Huvudmaskin.count(),
        base44.entities.Category.count(),
        base44.entities.Kund.count(),
        base44.entities.ToolLog.count(),
        base44.entities.MaterialLager.count(notDeleted),
        base44.entities.Transfer.count(),
        base44.entities.CheckoutReport.count(),
      ]);

      // Role distribution from team members
      const roleDistribution = {};
      teamMembers.filter(m => m.is_active !== false).forEach(m => {
        const role = m.role || 'okänd';
        roleDistribution[role] = (roleDistribution[role] || 0) + 1;
      });

      // Loan status breakdown
      const loanStatuses = {};
      loanRequests.forEach(lr => {
        const s = lr.status || 'unknown';
        loanStatuses[s] = (loanStatuses[s] || 0) + 1;
      });

      // Workwear request status breakdown
      const workwearStatuses = {};
      workwearRequests.forEach(wr => {
        const s = wr.status || 'unknown';
        workwearStatuses[s] = (workwearStatuses[s] || 0) + 1;
      });

      // Location types
      const locationTypes = {};
      locations.filter(l => l.is_active !== false).forEach(l => {
        const t = l.type || 'other';
        locationTypes[t] = (locationTypes[t] || 0) + 1;
      });

      return {
        counts: {
          e_tool: toolsCount,
          e_handtool: handToolsCount,
          e_arbetsklader: arbetskladerCount,
          e_lokalvardsartikel: lokalvardsArtiklarCount,
          e_location: locations.filter(l => l.is_active !== false).length,
          e_teammember: teamMembers.filter(m => m.is_active !== false).length,
          e_loanrequest: loanRequests.length,
          e_workwearrequest: workwearRequests.length,
          e_lokalvardrequest: lokalvardRequestsCount,
          e_uttag: uttagCount,
          e_inkop: inkopCount,
          e_checkout: checkoutsCount,
          e_inventorysession: inventorySessionsCount,
          e_inventoryreport: inventoryReportsCount,
          e_servicerecord: serviceRecordsCount,
          e_huvudmaskin: huvudmaskinerCount,
          e_category: categoriesCount,
          e_kund: kunderCount,
          e_toollog: toolLogsCount,
          e_transfer: transfersCount,
          e_checkoutreport: checkoutReportsCount,
          e_materiallager: materialLagerCount,
        },
        roleDistribution,
        loanStatuses,
        workwearStatuses,
        locationTypes,
        totalActiveTeam: teamMembers.filter(m => m.is_active !== false).length,
        totalInactiveTeam: teamMembers.filter(m => m.is_active === false).length,
        fetchedAt: new Date().toISOString(),
      };
    },
    staleTime: 30_000, // refetch every 30s
  });
}