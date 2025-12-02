import { base44 } from "@/api/base44Client";

// Configuração de pontos por ação
const POINTS_CONFIG = {
  devotional: 5,
  challenge: 10,
  emotion: 3,
  prayer: 7,
  moment: 8,
  calendar: 2,
  bible: 3
};

// Emoções consideradas positivas
const POSITIVE_EMOTIONS = ["feliz", "grato", "apaixonado", "esperancoso"];

/**
 * Registra pontos para uma ação do casal
 * @param {string} userId - ID do usuário que realizou a ação
 * @param {string} partnerId - ID do parceiro
 * @param {string} action - Tipo de ação realizada
 * @param {string} emotion - Emoção (opcional, apenas para action = emotion)
 * @returns {Promise<object>} - {pointRecord, unlockedBadges[]}
 */
export async function registerLovePoints(userId, partnerId, action, emotion = null) {
  try {
    // Se for emoção, verificar se é positiva
    if (action === "emotion" && emotion && !POSITIVE_EMOTIONS.includes(emotion)) {
      return { pointRecord: null, unlockedBadges: [] };
    }

    const points = POINTS_CONFIG[action] || 0;
    const today = new Date().toISOString().split('T')[0];

    // Buscar pontuação total atual do casal
    const allPoints = await base44.entities.LovePoints.filter({
      userId: [userId, partnerId],
      partnerId: [userId, partnerId]
    });

    const currentTotal = allPoints.length > 0 
      ? Math.max(...allPoints.map(p => p.totalPoints || 0))
      : 0;

    const newTotal = currentTotal + points;

    // Criar registro de pontos
    const pointRecord = await base44.entities.LovePoints.create({
      userId,
      partnerId,
      action,
      points,
      date: today,
      totalPoints: newTotal
    });

    // Verificar se desbloqueou algum badge
    const unlockedBadges = await checkNewBadges(newTotal, currentTotal);

    // Se desbloqueou badges, enviar notificação para o casal
    if (unlockedBadges.length > 0) {
      await sendBadgeNotifications(userId, partnerId, unlockedBadges);
    }

    return { pointRecord, unlockedBadges };
  } catch (error) {
    console.error("Erro ao registrar pontos:", error);
    return { pointRecord: null, unlockedBadges: [] };
  }
}

/**
 * Verifica se o casal desbloqueou novos badges
 * @param {number} newTotal - Nova pontuação total
 * @param {number} oldTotal - Pontuação anterior
 * @returns {Promise<array>} - Lista de badges desbloqueados
 */
async function checkNewBadges(newTotal, oldTotal) {
  try {
    const allBadges = await base44.entities.LoveBadges.list('minPoints');
    
    const unlockedBadges = allBadges.filter(
      badge => badge.minPoints <= newTotal && badge.minPoints > oldTotal
    );

    return unlockedBadges;
  } catch (error) {
    console.error("Erro ao verificar badges:", error);
    return [];
  }
}

/**
 * Envia notificações push para o casal sobre badges desbloqueados
 * @param {string} userId - ID do usuário
 * @param {string} partnerId - ID do parceiro
 * @param {array} badges - Lista de badges desbloqueados
 */
async function sendBadgeNotifications(userId, partnerId, badges) {
  try {
    // Buscar dados dos usuários para enviar notificação
    const users = await base44.entities.User.list();
    const user = users.find(u => u.id === userId);
    const partner = users.find(u => u.id === partnerId);

    for (const badge of badges) {
      const title = `🏆 Nova Conquista Desbloqueada!`;
      const body = `Parabéns! Vocês alcançaram: ${badge.badgeName}! 💛 ${badge.message}`;

      // Enviar notificação para ambos os usuários do casal
      if (user?.email) {
        try {
          await base44.integrations.Core.SendEmail({
            to: user.email,
            subject: title,
            body: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #F7EADF; border-radius: 10px;">
                <div style="text-align: center; margin-bottom: 20px;">
                  <div style="font-size: 60px; margin-bottom: 10px;">${badge.icon || "🏆"}</div>
                  <h1 style="color: #2E2622; margin: 0;">Parabéns! 🎉</h1>
                </div>
                <div style="background-color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                  <p style="color: #2E2622; font-size: 18px; text-align: center; margin-bottom: 10px;">
                    Vocês alcançaram a conquista:
                  </p>
                  <h2 style="color: #E4C188; text-align: center; font-size: 28px; margin: 10px 0;">
                    ${badge.badgeName}
                  </h2>
                  <p style="color: #E66959; font-size: 16px; text-align: center; background-color: #FFF8E7; padding: 15px; border-radius: 8px;">
                    💛 ${badge.message}
                  </p>
                  <p style="color: #2E2622; text-align: center; margin-top: 20px;">
                    <strong>${badge.minPoints} pontos alcançados!</strong>
                  </p>
                </div>
                <p style="text-align: center; color: #2E2622; opacity: 0.7; font-size: 14px;">
                  Continue fortalecendo seu amor em Cristo! ❤️
                </p>
              </div>
            `
          });
        } catch (emailError) {
          console.error("Erro ao enviar email:", emailError);
        }
      }

      if (partner?.email && partner.email !== user?.email) {
        try {
          await base44.integrations.Core.SendEmail({
            to: partner.email,
            subject: title,
            body: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #F7EADF; border-radius: 10px;">
                <div style="text-align: center; margin-bottom: 20px;">
                  <div style="font-size: 60px; margin-bottom: 10px;">${badge.icon || "🏆"}</div>
                  <h1 style="color: #2E2622; margin: 0;">Parabéns! 🎉</h1>
                </div>
                <div style="background-color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                  <p style="color: #2E2622; font-size: 18px; text-align: center; margin-bottom: 10px;">
                    Vocês alcançaram a conquista:
                  </p>
                  <h2 style="color: #E4C188; text-align: center; font-size: 28px; margin: 10px 0;">
                    ${badge.badgeName}
                  </h2>
                  <p style="color: #E66959; font-size: 16px; text-align: center; background-color: #FFF8E7; padding: 15px; border-radius: 8px;">
                    💛 ${badge.message}
                  </p>
                  <p style="color: #2E2622; text-align: center; margin-top: 20px;">
                    <strong>${badge.minPoints} pontos alcançados!</strong>
                  </p>
                </div>
                <p style="text-align: center; color: #2E2622; opacity: 0.7; font-size: 14px;">
                  Continue fortalecendo seu amor em Cristo! ❤️
                </p>
              </div>
            `
          });
        } catch (emailError) {
          console.error("Erro ao enviar email para parceiro:", emailError);
        }
      }
    }
  } catch (error) {
    console.error("Erro ao enviar notificações:", error);
  }
}

/**
 * Busca a pontuação total atual do casal
 * @param {string} userId - ID de um dos usuários do casal
 * @param {string} partnerId - ID do parceiro
 * @returns {Promise<number>} - Pontuação total
 */
export async function getTotalPoints(userId, partnerId) {
  try {
    const allPoints = await base44.entities.LovePoints.filter({
      userId: [userId, partnerId],
      partnerId: [userId, partnerId]
    });

    if (allPoints.length === 0) return 0;
    
    return Math.max(...allPoints.map(p => p.totalPoints || 0));
  } catch (error) {
    console.error("Erro ao buscar pontos totais:", error);
    return 0;
  }
}

/**
 * Busca badges desbloqueados pelo casal
 * @param {number} totalPoints - Pontuação total do casal
 * @returns {Promise<array>} - Lista de badges desbloqueados
 */
export async function getUnlockedBadges(totalPoints) {
  try {
    const allBadges = await base44.entities.LoveBadges.list('minPoints');
    return allBadges.filter(badge => badge.minPoints <= totalPoints);
  } catch (error) {
    console.error("Erro ao buscar badges:", error);
    return [];
  }
}

/**
 * Busca o próximo badge a ser desbloqueado
 * @param {number} totalPoints - Pontuação total do casal
 * @returns {Promise<object|null>} - Próximo badge ou null
 */
export async function getNextBadge(totalPoints) {
  try {
    const allBadges = await base44.entities.LoveBadges.list('minPoints');
    const nextBadges = allBadges.filter(badge => badge.minPoints > totalPoints);
    return nextBadges.length > 0 ? nextBadges[0] : null;
  } catch (error) {
    console.error("Erro ao buscar próximo badge:", error);
    return null;
  }
}