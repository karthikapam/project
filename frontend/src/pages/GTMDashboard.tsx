import React, { useEffect, useState } from 'react';
import { User, Consultant, Feedback } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { ConsultantList } from '../components/ConsultantList';
import { FeedbackModal } from '../components/FeedbackModal';
import { Toast } from '../components/Toast';
import { StarIcon, CalendarIcon } from 'lucide-react';
interface GTMDashboardProps {
  user: User;
  consultants: Consultant[];
  feedbackList: Feedback[];
  onAddFeedback: (feedback: { consultantId: number; rating: number; comments: string }) => Promise<void> | void;
  onLogout: () => void;
}
export function GTMDashboard({
  user,
  consultants,
  feedbackList,
  onAddFeedback,
  onLogout
}: GTMDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>(
    'dashboard'
  );
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedConsultant, setSelectedConsultant] =
  useState<Consultant | null>(null);
  const [showToast, setShowToast] = useState(false);
  const countries = Array.from(new Set(consultants.map((c) => c.country))).sort();
  const selectedCountrySafe = countries.includes(selectedCountry) ? selectedCountry : countries[0] ?? '';

  useEffect(() => {
    if (!selectedCountrySafe && countries.length > 0) {
      setSelectedCountry(countries[0]);
    }
  }, [selectedCountrySafe, countries]);

  const filteredConsultants = consultants.filter(
    (c) => c.country === selectedCountrySafe
  );
  const myFeedback = feedbackList.
  filter((f) => f.gtmManager === user.email).
  sort((a, b) => b.timestamp - a.timestamp);
  const handleFeedbackSubmit = async (rating: number, comments: string) => {
    if (selectedConsultant) {
      await Promise.resolve(onAddFeedback({
        consultantId: selectedConsultant.id,
        rating,
        comments
      }));
      setSelectedConsultant(null);
      setShowToast(true);
    }
  };
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        onNavigate={setActiveTab}
        onLogout={onLogout} />
      

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Navbar user={user} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {activeTab === 'dashboard' ?
          <div className="max-w-6xl mx-auto">
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Submit Feedback
                </h1>
                <p className="text-gray-600">
                  Select a country and consultant to provide your feedback.
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8 overflow-x-auto">
                <div className="flex gap-3 min-w-max">
                  {countries.map((country) =>
                <button
                  key={country}
                  onClick={() => setSelectedCountry(country)}
                      className={`px-6 py-2.5 rounded-lg font-medium transition-all ${selectedCountrySafe === country ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
                  
                      {country}
                    </button>
                )}
                </div>
              </div>

              <div className="mb-6 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">
                  Consultants in {selectedCountrySafe || 'N/A'}
                </h2>
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {filteredConsultants.length} found
                </span>
              </div>

              <ConsultantList
              consultants={filteredConsultants}
              onSelectConsultant={setSelectedConsultant} />
            
            </div> :

          <div className="max-w-6xl mx-auto">
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  My Feedback History
                </h1>
                <p className="text-gray-600">
                  Review the feedback you have submitted previously.
                </p>
              </div>

              {myFeedback.length === 0 ?
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200 border-dashed">
                  <p className="text-gray-500">
                    You haven't submitted any feedback yet.
                  </p>
                  <button
                onClick={() => setActiveTab('dashboard')}
                className="mt-4 text-blue-600 font-medium hover:underline">
                
                    Go to Dashboard to submit one
                  </button>
                </div> :

            <div className="space-y-4">
                  {myFeedback.map((feedback) =>
              <div
                key={feedback.id}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            {feedback.consultantName}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {feedback.country}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full">
                            <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                            <span className="font-bold text-yellow-700">
                              {feedback.rating}.0
                            </span>
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <CalendarIcon className="w-4 h-4 mr-1" />
                            {new Date(feedback.timestamp).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg text-gray-700 text-sm">
                        "{feedback.comments}"
                      </div>
                    </div>
              )}
                </div>
            }
            </div>
          }
        </main>
      </div>

      {selectedConsultant &&
      <FeedbackModal
        consultant={selectedConsultant}
        onClose={() => setSelectedConsultant(null)}
        onSubmit={handleFeedbackSubmit} />

      }

      <Toast
        show={showToast}
        message="Feedback submitted successfully"
        onClose={() => setShowToast(false)} />
      
    </div>);

}