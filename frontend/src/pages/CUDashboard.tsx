import React, { useMemo, useState } from 'react';
import { User, Feedback } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import {
  SearchIcon,
  FilterIcon,
  StarIcon,
  ClockIcon,
  UserIcon } from
'lucide-react';
interface CUDashboardProps {
  user: User;
  feedbackList: Feedback[];
  onLogout: () => void;
}
export function CUDashboard({
  user,
  feedbackList,
  onLogout
}: CUDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>(
    'dashboard'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [selectedConsultantHistory, setSelectedConsultantHistory] = useState<
    string | null>(
    null);
  // For Dashboard view - Filtered feedback
  const filteredFeedback = useMemo(() => {
    return feedbackList.
    filter((f) => {
      const matchesSearch = f.consultantName.
      toLowerCase().
      includes(searchTerm.toLowerCase());
      const matchesRating =
      ratingFilter === 'all' || f.rating === ratingFilter;
      return matchesSearch && matchesRating;
    }).
    sort((a, b) => b.timestamp - a.timestamp);
  }, [feedbackList, searchTerm, ratingFilter]);
  // For History view - Get unique consultants who have feedback
  const consultantsWithFeedback = useMemo(() => {
    const uniqueNames = Array.from(
      new Set(feedbackList.map((f) => f.consultantName))
    );
    return uniqueNames.sort();
  }, [feedbackList]);
  // For History view - Get feedback for selected consultant
  const historyFeedback = useMemo(() => {
    if (!selectedConsultantHistory) return [];
    return feedbackList.
    filter((f) => f.consultantName === selectedConsultantHistory).
    sort((a, b) => b.timestamp - a.timestamp);
  }, [feedbackList, selectedConsultantHistory]);
  const renderFeedbackCard = (feedback: Feedback) =>
  <div
    key={feedback.id}
    className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            {feedback.consultantName}
          </h3>
          <p className="text-sm text-gray-500">{feedback.country}</p>
        </div>
        <div className="flex items-center bg-yellow-50 px-2.5 py-1 rounded-lg border border-yellow-100">
          <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
          <span className="font-bold text-yellow-700">{feedback.rating}.0</span>
        </div>
      </div>

      <p className="text-gray-700 text-sm mb-6 line-clamp-3 bg-gray-50 p-3 rounded-lg">
        "{feedback.comments}"
      </p>

      <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-4">
        <div className="flex items-center">
          <UserIcon className="w-3.5 h-3.5 mr-1" />
          {feedback.gtmManager}
        </div>
        <div className="flex items-center">
          <ClockIcon className="w-3.5 h-3.5 mr-1" />
          {new Date(feedback.timestamp).toLocaleDateString()}
        </div>
      </div>
    </div>;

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
          <div className="max-w-7xl mx-auto">
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  All Feedback
                </h1>
                <p className="text-gray-600">
                  View and filter feedback submitted by GTM Managers.
                </p>
              </div>

              {/* Filters */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <SearchIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                  type="text"
                  placeholder="Search by consultant name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                
                </div>
                <div className="relative min-w-[200px]">
                  <FilterIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <select
                  value={ratingFilter}
                  onChange={(e) =>
                  setRatingFilter(
                    e.target.value === 'all' ?
                    'all' :
                    Number(e.target.value)
                  )
                  }
                  className="w-full pl-10 pr-8 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white">
                  
                    <option value="all">All Ratings</option>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
              </div>

              {/* Feedback Grid */}
              {filteredFeedback.length === 0 ?
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200 border-dashed">
                  <p className="text-gray-500">
                    No feedback entries found matching your criteria.
                  </p>
                </div> :

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredFeedback.map(renderFeedbackCard)}
                </div>
            }
            </div> :

          <div className="max-w-7xl mx-auto">
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Consultant History
                </h1>
                <p className="text-gray-600">
                  Select a consultant to view all their past feedback.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Consultant List Sidebar */}
                <div className="w-full md:w-1/3 lg:w-1/4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-semibold text-gray-800">Consultants</h2>
                  </div>
                  <div className="max-h-[600px] overflow-y-auto">
                    {consultantsWithFeedback.length === 0 ?
                  <div className="p-4 text-sm text-gray-500 text-center">
                        No feedback available yet.
                      </div> :

                  consultantsWithFeedback.map((name) =>
                  <button
                    key={name}
                    onClick={() => setSelectedConsultantHistory(name)}
                    className={`w-full text-left px-4 py-3 border-b border-gray-50 transition-colors ${selectedConsultantHistory === name ? 'bg-blue-50 text-blue-700 border-l-4 border-l-blue-600' : 'hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent'}`}>
                    
                          {name}
                        </button>
                  )
                  }
                  </div>
                </div>

                {/* History Content */}
                <div className="w-full md:w-2/3 lg:w-3/4">
                  {!selectedConsultantHistory ?
                <div className="text-center py-16 bg-white rounded-xl border border-gray-200 border-dashed h-full flex items-center justify-center">
                      <p className="text-gray-500">
                        Select a consultant from the list to view their history.
                      </p>
                    </div> :

                <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        History for {selectedConsultantHistory}
                        <span className="text-sm font-normal bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                          {historyFeedback.length} entries
                        </span>
                      </h2>
                      <div className="space-y-4">
                        {historyFeedback.map((feedback) =>
                    <div
                      key={feedback.id}
                      className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-md border border-yellow-100">
                                <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                                <span className="font-bold text-yellow-700">
                                  {feedback.rating}.0
                                </span>
                              </div>
                              <div className="text-sm text-gray-500 flex items-center">
                                <ClockIcon className="w-4 h-4 mr-1" />
                                {new Date(
                            feedback.timestamp
                          ).toLocaleDateString()}
                              </div>
                            </div>
                            <p className="text-gray-800 mb-4">
                              "{feedback.comments}"
                            </p>
                            <div className="text-sm text-gray-500 flex items-center border-t border-gray-50 pt-3">
                              <UserIcon className="w-4 h-4 mr-1" />
                              Submitted by:{' '}
                              <span className="font-medium text-gray-700 ml-1">
                                {feedback.gtmManager}
                              </span>
                            </div>
                          </div>
                    )}
                      </div>
                    </div>
                }
                </div>
              </div>
            </div>
          }
        </main>
      </div>
    </div>);

}