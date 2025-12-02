import { base44 } from "@/api/base44Client";

/**
 * Garante que o usuário tenha coupleId e coupleCode
 * Idempotente - pode ser chamado múltiplas vezes
 * @returns {Promise<{user, coupleId, coupleCode, couplePremium}>}
 */
export async function ensureCoupleAndCode() {
  try {
    const me = await base44.auth.me();
    
    const resp = await base44.functions.invoke('ensureCoupleForUser', {
      userId: me.id,
      email: me.email,
    });
    
    const data = resp?.data || {};
    
    // Garantir vínculo do user com o coupleId retornado
    if (!me.coupleId && data.coupleId) {
      try {
        await base44.entities.User.update(me.id, { coupleId: data.coupleId });
      } catch (e) {
        console.log('[ensureCoupleAndCode] Erro ao vincular coupleId:', e);
      }
    }
    
    return {
      user: me,
      coupleId: data.coupleId || me.coupleId || null,
      coupleCode: data.coupleCode || me.coupleCode || null,
      couplePremium: !!(data.couplePremium),
    };
  } catch (error) {
    console.error('[ensureCoupleAndCode] Erro:', error);
    // Retornar valores padrão em caso de erro
    const me = await base44.auth.me();
    return {
      user: me,
      coupleId: me.coupleId || null,
      coupleCode: me.coupleCode || null,
      couplePremium: false,
    };
  }
}