// ==============================|| THEME CONSTANT ||============================== //

export const APP_DEFAULT_PATH = '/';
export const DRAWER_WIDTH = 260;
export const MINI_DRAWER_WIDTH = 60;
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
export const LOGIN_ENDPOINT = import.meta.env.VITE_APP_LOGIN_ENDPOINT || '/auth/login';
export const USERS_ENDPOINT = '/users';
export const LOANS_ENDPOINT = import.meta.env.VITE_APP_LOANS_ENDPOINT || '/loans';
export const PROPERTIES_ENDPOINT = '/properties';
export const UNITS_ENDPOINT = '/units';
export const ADDRESSES_ENDPOINT = '/addresses';
export const CREDIT_SCORING_ENDPOINT = '/credit-scoring';
export const SCORING_ENDPOINT = '/scoring';
export const BEHAVIORAL_FEATURES_ENDPOINT = '/behavioral-features';
export const ELIGIBILITY_ENDPOINT = '/eligibility';
export const FINANCIAL_RECORDS_ENDPOINT = '/financial-records';
export const LANDLORDS_ENDPOINT = '/landlords';
export const LOAN_ADMINS_ENDPOINT = '/loan-admins';
export const LEDGER_ENDPOINT = '/ledger';
export const RENTAL_PROFILES_ENDPOINT = '/rental-profiles';
export const RISK_WEIGHTS_ENDPOINT = '/admin/weights';
export const TENANT_CAPACITIES_ENDPOINT = '/tenant-capacities';
export const TENANTS_ENDPOINT = '/tenants';
export const TENANT_FEATURE_HISTORY_ENDPOINT = '/tenant-feature-link';
export const APP_HEADER_KEY = 'X-APP';
export const ACTOR_ID_HEADER = import.meta.env.VITE_APP_ACTOR_ID_HEADER || 'actor_id';

const config = {
  fontFamily: `'Manrope', sans-serif`
};

export default config;
