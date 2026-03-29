import React, { useState } from 'react';
import { Consultant } from '../types';
import { StarIcon, XIcon } from 'lucide-react';
interface FeedbackModalProps {
  consultant: Consultant;
  onClose: () => void;
  onSubmit: (rating: number, comments: string) => void;
}
export function FeedbackModal({
  consultant,
  onClose,
  onSubmit
}: FeedbackModalProps) {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comments, setComments] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }
    if (comments.trim().length === 0) {
      setError('Please enter your comments');
      return;
    }
    onSubmit(rating, comments);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true">
        
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Submit Feedback</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100">
            
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-1">Consultant</p>
            <p className="font-medium text-gray-900">
              {consultant.name} ({consultant.country})
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) =>
              <button
                key={star}
                type="button"
                onClick={() => {
                  setRating(star);
                  setError('');
                }}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full p-1 transition-transform hover:scale-110">
                
                  <StarIcon
                  className={`w-8 h-8 ${star <= (hoverRating || rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                
                </button>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label
              htmlFor="comments"
              className="block text-sm font-medium text-gray-700 mb-2">
              
              Comments <span className="text-red-500">*</span>
            </label>
            <textarea
              id="comments"
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow resize-none"
              placeholder="Share your experience working with this consultant..."
              value={comments}
              onChange={(e) => {
                setComments(e.target.value);
                setError('');
              }} />
            
          </div>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <div className="flex gap-3 justify-end mt-8">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
              
              Submit Feedback
            </button>
          </div>
        </form>
      </div>
    </div>);

}