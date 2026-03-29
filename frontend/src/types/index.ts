export interface User {
  id: number;
  email: string;
  role: 'GTM' | 'CU';
}

export interface Consultant {
  id: number;
  name: string;
  country: string;
  cuManagerId: number;
}

export interface Feedback {
  id: number;
  consultantId: number;
  consultantName: string;
  country: string;
  rating: number;
  comments: string;
  gtmManager: string;
  timestamp: number;
}