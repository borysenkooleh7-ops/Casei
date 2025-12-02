import { base44 } from './base44Client';


export const createStripeCheckoutSession = base44.functions.createStripeCheckoutSession;

export const preflightStripe = base44.functions.preflightStripe;

export const ensureCoupleForUser = base44.functions.ensureCoupleForUser;

export const syncCouplePremium = base44.functions.syncCouplePremium;

export const activatePremiumForCurrentUser = base44.functions.activatePremiumForCurrentUser;

export const generateUserPairCode = base44.functions.generateUserPairCode;

export const pairWithCode = base44.functions.pairWithCode;

export const getUserById = base44.functions.getUserById;

export const signupUser = base44.functions.signupUser;

export const loginUser = base44.functions.loginUser;

