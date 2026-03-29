export const ROLES = Object.freeze({
  CANDIDATE: 'candidate',
  INTERVIEWER: 'interviewer',
  ADMIN: 'admin',
});

export const ROLE_VALUES = Object.values(ROLES);

export const ROLE_LABELS = {
  [ROLES.CANDIDATE]: 'Candidate',
  [ROLES.INTERVIEWER]: 'Recruiter / Interviewer',
  [ROLES.ADMIN]: 'Admin',
};

export const DASHBOARD_PATHS = {
  [ROLES.CANDIDATE]: '/candidate',
  [ROLES.INTERVIEWER]: '/recruiter',
  [ROLES.ADMIN]: '/admin',
};
