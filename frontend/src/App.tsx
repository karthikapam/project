import React, { useEffect, useMemo, useState } from 'react';
import { User, Feedback, Consultant } from './types';
import { LoginPage } from './pages/LoginPage';
import { GTMDashboard } from './pages/GTMDashboard';
import { CUDashboard } from './pages/CUDashboard';
import {
  getConsultants,
  getFeedbackByCu,
  getFeedbackByGtm,
  login,
  submitFeedback,
  ApiError } from
'./services/api';

const AUTH_TOKEN_KEY = 'feedback_auth_token';
const AUTH_USER_KEY = 'feedback_auth_user';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const rawUser = localStorage.getItem(AUTH_USER_KEY);
    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser) as User;
    } catch {
      localStorage.removeItem(AUTH_USER_KEY);
      return null;
    }
  });
  const [authToken, setAuthToken] = useState<string>(
    () => localStorage.getItem(AUTH_TOKEN_KEY) ?? ''
  );
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [error, setError] = useState('');

  const isAuthenticated = useMemo(
    () => Boolean(currentUser && authToken),
    [currentUser, authToken]
  );

  const loadDashboardData = async (user: User, token: string) => {
    setIsDataLoading(true);
    setError('');
    try {
      if (user.role === 'GTM') {
        const [consultantData, feedbackData] = await Promise.all([
          getConsultants(token),
          getFeedbackByGtm(token, user.id)
        ]);
        setConsultants(consultantData);
        setFeedbackList(feedbackData);
      } else {
        const feedbackData = await getFeedbackByCu(token, user.id);
        setConsultants([]);
        setFeedbackList(feedbackData);
      }
    } catch (loadError) {
      console.error(loadError);
      setError('Unable to load data from server. Please log in again.');
      handleLogout();
    } finally {
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      return;
    }

    void loadDashboardData(currentUser, authToken);
  }, [isAuthenticated, currentUser, authToken]);

  const handleLogin = async (email: string, password: string) => {
    setIsAuthLoading(true);
    setError('');
    try {
      const response = await login(email, password);
      setCurrentUser(response.user);
      setAuthToken(response.token);
      localStorage.setItem(AUTH_TOKEN_KEY, response.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.user));
    } catch (loginError) {
      console.error(loginError);
      const message = loginError instanceof Error ? loginError.message : '';

      if (loginError instanceof ApiError) {
        if (loginError.status === 401) {
          setError('Invalid credentials. Try gtm@nexer.com / 123 or cu@nexer.com / 123.');
        } else if (
          loginError.status >= 500 ||
          message.includes('Unable to connect to any of the specified MySQL hosts') ||
          message.includes('transient failure')
        ) {
          setError('Backend connected, but MySQL is not reachable. Start MySQL and verify appsettings connection string.');
        } else {
          setError(`Login failed with status ${loginError.status}. Check backend logs.`);
        }
      } else if (message.includes('Failed to fetch')) {
        setError('Backend API is not reachable on http://localhost:5002. Start backend first, then try again.');
      } else {
        setError('Login failed unexpectedly. Check backend logs for details.');
      }
      throw loginError;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken('');
    setConsultants([]);
    setFeedbackList([]);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  };

  const handleAddFeedback = (
  newFeedback: { consultantId: number; rating: number; comments: string }) =>
  {
    if (!currentUser || !authToken) {
      return;
    }

    return submitFeedback(authToken, newFeedback)
      .then(() => loadDashboardData(currentUser, authToken));
  };

  // Conditional Routing based on authentication and role
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} isLoading={isAuthLoading} error={error} />;
  }
  if (isDataLoading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-600">Loading dashboard...</div>;
  }

  if (currentUser.role === 'GTM') {
    return (
      <GTMDashboard
        user={currentUser}
        consultants={consultants}
        feedbackList={feedbackList}
        onAddFeedback={handleAddFeedback}
        onLogout={handleLogout} />);


  }
  if (currentUser.role === 'CU') {
    return (
      <CUDashboard
        user={currentUser}
        feedbackList={feedbackList}
        onLogout={handleLogout} />);


  }
  return null;
}