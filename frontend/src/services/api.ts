import { Consultant, Feedback, User } from '../types';

const API_BASE_URL = 'http://localhost:5002';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

type LoginResponse = {
  token: string;
  user: User;
};

type FeedbackApiModel = {
  id: number;
  consultantId: number;
  consultantName: string;
  country: string;
  cuManagerId: number;
  gtmManagerId: number;
  gtmManagerEmail: string;
  rating: number;
  comments: string;
  createdAt: string;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {})
    },
    ...options
  });

  if (!response.ok) {
    const message = await response.text();
    throw new ApiError(response.status, message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function mapFeedback(item: FeedbackApiModel): Feedback {
  return {
    id: item.id,
    consultantId: item.consultantId,
    consultantName: item.consultantName,
    country: item.country,
    rating: item.rating,
    comments: item.comments,
    gtmManager: item.gtmManagerEmail,
    timestamp: new Date(item.createdAt).getTime()
  };
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export async function getConsultants(token: string): Promise<Consultant[]> {
  return request<Consultant[]>('/api/consultants', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export async function getFeedbackByGtm(token: string, gtmManagerId: number): Promise<Feedback[]> {
  const result = await request<FeedbackApiModel[]>(`/api/feedback/gtm/${gtmManagerId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return result.map(mapFeedback);
}

export async function getFeedbackByCu(token: string, cuManagerId: number): Promise<Feedback[]> {
  const result = await request<FeedbackApiModel[]>(`/api/feedback/cu/${cuManagerId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return result.map(mapFeedback);
}

export async function submitFeedback(
  token: string,
  payload: { consultantId: number; rating: number; comments: string }
): Promise<void> {
  await request('/api/feedback', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
}
