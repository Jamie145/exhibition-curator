import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { 
  XMarkIcon, 
  ShareIcon,
  LinkIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import type { Exhibition } from '../../types/exhibition';
import { generateShareableUrl, copyExhibitionUrl, generateSocialShareUrls } from '../../utils/shareUtils';
import { analyticsManager } from '../../utils/analyticsUtils';

interface ShareExhibitionModalProps {
  exhibition: Exhibition;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareExhibitionModal: React.FC<ShareExhibitionModalProps> = ({
  exhibition,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = generateShareableUrl(exhibition);
  const socialUrls = generateSocialShareUrls(exhibition);

  const handleCopyUrl = async () => {
    const success = await copyExhibitionUrl(exhibition);
    setCopied(success);
    if (success) {
      analyticsManager.trackExhibitionShare(exhibition.id);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSocialShare = (url: string) => {
    analyticsManager.trackExhibitionShare(exhibition.id);
    window.open(url, '_blank', 'width=600,height=400');
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <ShareIcon className="h-6 w-6 text-blue-600 mr-2" />
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                Share Exhibition
              </Dialog.Title>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Exhibition Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-1">{exhibition.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-2">{exhibition.description}</p>
              <p className="text-xs text-gray-500 mt-2">
                {exhibition.artworks.length} artwork{exhibition.artworks.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Share URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Exhibition URL
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                />
                <button
                  onClick={handleCopyUrl}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    copied
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {copied ? (
                    <CheckIcon className="h-4 w-4" />
                  ) : (
                    <LinkIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
              {copied && (
                <p className="text-sm text-green-600 mt-1">URL copied to clipboard!</p>
              )}
            </div>

            {/* Social Sharing */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Share on social media
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSocialShare(socialUrls.twitter)}
                  className="flex items-center justify-center px-3 py-2 bg-blue-400 text-white rounded-md hover:bg-blue-500 transition-colors"
                >
                  <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                  Twitter
                </button>
                
                <button
                  onClick={() => handleSocialShare(socialUrls.facebook)}
                  className="flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  Facebook
                </button>
                
                <button
                  onClick={() => handleSocialShare(socialUrls.linkedin)}
                  className="flex items-center justify-center px-4 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-800 transition-colors"
                >
                  LinkedIn
                </button>
                
                <button
                  onClick={() => handleSocialShare(socialUrls.email)}
                  className="flex items-center justify-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                >
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Email
                </button>
              </div>
            </div>

            {/* Note */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Shared exhibitions are view-only and don't require the viewer to have an account.
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};
