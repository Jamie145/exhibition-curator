import React, { useState, useEffect } from 'react';
import { 
  WifiIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { NetworkStatus } from '../../utils/pwaUtils';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(NetworkStatus.isOnline());
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const handleNetworkChange = (online: boolean) => {
      setIsOnline(online);
      
      // Show indicator when going offline or coming back online
      setShowIndicator(true);
      
      // Hide indicator after 5 seconds if online, keep visible if offline
      if (online) {
        setTimeout(() => setShowIndicator(false), 5000);
      }
    };

    NetworkStatus.addListener(handleNetworkChange);

    // Show indicator initially if offline
    if (!isOnline) {
      setShowIndicator(true);
    }

    return () => {
      NetworkStatus.removeListener(handleNetworkChange);
    };
  }, [isOnline]);

  if (!showIndicator) {
    return null;
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${
      showIndicator ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
    }`}>
      <div className={`flex items-center px-4 py-2 rounded-full shadow-lg ${
        isOnline 
          ? 'bg-green-100 text-green-800 border border-green-200'
          : 'bg-orange-100 text-orange-800 border border-orange-200'
      }`}>
        {isOnline ? (
          <>
            <CheckCircleIcon className="h-5 w-5 mr-2" />
            <span className="text-sm font-medium">Back online</span>
          </>
        ) : (
          <>
            <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
            <span className="text-sm font-medium">Working offline</span>
            <WifiIcon className="h-4 w-4 ml-2 opacity-50" />
          </>
        )}
      </div>
    </div>
  );
};
