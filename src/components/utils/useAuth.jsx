import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: user, isLoading: loadingUser } = useQuery({
    queryKey: ['current_user'],
    queryFn: () => base44.auth.me(),
    staleTime: 5 * 60 * 1000, // 5 minutos
    cacheTime: 10 * 60 * 1000, // 10 minutos
    retry: 1
  });

  const { data: couple, isLoading: loadingCouple } = useQuery({
    queryKey: ['couple', user?.coupleId],
    queryFn: async () => {
      if (!user?.coupleId) return null;
      const couples = await base44.entities.Couple.list();
      return couples.find(c => c.id === user.coupleId) || null;
    },
    enabled: !!user?.coupleId,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000
  });

  const { data: partner, isLoading: loadingPartner } = useQuery({
    queryKey: ['partner', couple?.id],
    queryFn: async () => {
      if (!couple?.uids || couple.uids.length < 2) return null;
      const partnerId = couple.uids.find(uid => uid !== user.id);
      if (!partnerId) return null;
      
      try {
        const resp = await base44.functions.invoke('getUserById', { userId: partnerId });
        return resp?.data?.user || null;
      } catch (e) {
        console.log('[useAuth] Erro ao buscar parceiro:', e);
        return null;
      }
    },
    enabled: !!couple && !!user,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000
  });

  const hasPremium = (
    user?.isPremium === true ||
    user?.subscription?.status === 'active' ||
    couple?.premium === true ||
    couple?.premiumActive === true
  );

  const isLoading = loadingUser || (user?.coupleId && loadingCouple);

  return {
    user,
    couple,
    partner,
    hasPremium,
    isLoading,
    isPaired: couple && couple.uids && couple.uids.length > 1
  };
}