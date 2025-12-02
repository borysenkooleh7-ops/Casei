import { base44 } from "@/api/base44Client";

/**
 * Garante que o coupleCode seja gerado apenas uma vez por sessão
 * Usa localStorage para lock por usuário
 */
export async function ensurePairCodeOnce(base44Client, user) {
  if (!user) return { generated: false, coupleCode: user?.coupleCode };
  
  const lockKey = `couplecode_lock_${user.id}`;
  
  if (!user.coupleCode) {
    if (!localStorage.getItem(lockKey)) {
      localStorage.setItem(lockKey, "1");
      const code = `CASEI-${Math.floor(100000 + Math.random() * 900000)}`;
      
      // Verificar unicidade
      const todosUsuarios = await base44Client.entities.User.list();
      let codigoUnico = code;
      while (todosUsuarios.some(u => u.coupleCode === codigoUnico)) {
        codigoUnico = `CASEI-${Math.floor(100000 + Math.random() * 900000)}`;
      }
      
      await base44Client.auth.updateMe({ coupleCode: codigoUnico });
      return { generated: true, coupleCode: codigoUnico };
    }
  }
  
  return { generated: false, coupleCode: user.coupleCode };
}

/**
 * Protege contra múltiplas navegações para a mesma rota
 * Usa sessionStorage para lock de navegação
 */
export function routeGuardOnce(pageKey, navigate, url) {
  const navKey = `nav_lock_${pageKey}`;
  
  if (!sessionStorage.getItem(navKey)) {
    sessionStorage.setItem(navKey, "1");
    navigate(url);
    return true;
  }
  
  return false;
}

/**
 * Limpa todos os locks ao fazer logout
 */
export function clearLocksOnLogout(userId) {
  // Limpar lock de código
  if (userId) {
    localStorage.removeItem(`couplecode_lock_${userId}`);
  }
  
  // Limpar locks de navegação
  Object.keys(sessionStorage).forEach(k => {
    if (k.startsWith("nav_lock_")) {
      sessionStorage.removeItem(k);
    }
  });
}

/**
 * Gera um novo código manualmente (força regeração)
 */
export async function forceGenerateNewCode() {
  try {
    let codigoUnico = `CASEI-${Math.floor(100000 + Math.random() * 900000)}`;
    
    const todosUsuarios = await base44.entities.User.list();
    while (todosUsuarios.some(u => u.coupleCode === codigoUnico)) {
      codigoUnico = `CASEI-${Math.floor(100000 + Math.random() * 900000)}`;
    }

    await base44.auth.updateMe({ coupleCode: codigoUnico });
    
    // Atualizar lock
    const user = await base44.auth.me();
    if (user?.id) {
      localStorage.setItem(`couplecode_lock_${user.id}`, "1");
    }
    
    return codigoUnico;
  } catch (error) {
    console.error("❌ Erro ao forçar geração de código:", error);
    throw error;
  }
}