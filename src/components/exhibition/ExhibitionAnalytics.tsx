import React, { useState, useEffect } from 'react';
import { 
  ChartBarIcon,
  EyeIcon,
  ShareIcon,
  PrinterIcon,
  ArrowTrendingUpIcon,
  CalendarIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import type { Exhibition } from '../../types/exhibition';
import { analyticsManager, type ExhibitionAnalytics as ExhibitionAnalyticsData, type AnalyticsSummary } from '../../utils/analyticsUtils';

interface ExhibitionAnalyticsProps {
  exhibition?: Exhibition;
  exhibitions: Exhibition[];
  showSummary?: boolean;
}

export const ExhibitionAnalytics: React.FC<ExhibitionAnalyticsProps> = ({
  exhibition,
  exhibitions,
  showSummary = false,
}) => {
  const [analytics, setAnalytics] = useState<ExhibitionAnalyticsData | null>(null);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [viewTrends, setViewTrends] = useState<{ date: string; views: number }[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<7 | 14 | 30>(7);

  useEffect(() => {
    if (exhibition) {
      const exhibitionAnalytics = analyticsManager.getExhibitionAnalytics(exhibition.id);
      setAnalytics(exhibitionAnalytics);
      
      if (exhibitionAnalytics) {
        const trends = analyticsManager.getViewTrends(exhibition.id, selectedPeriod);
        setViewTrends(trends);
        analyticsManager.updatePopularArtworks(exhibition.id, exhibition.artworks);
      }
    }

    if (showSummary) {
      const summaryData = analyticsManager.getAnalyticsSummary(exhibitions);
      setSummary(summaryData);
    }
  }, [exhibition, exhibitions, showSummary, selectedPeriod]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getEngagementRate = () => {
    if (!analytics || analytics.views === 0) return 0;
    const totalEngagements = analytics.shares + analytics.prints;
    return Math.round((totalEngagements / analytics.views) * 100);
  };

  if (showSummary && summary) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <ChartBarIcon className="h-6 w-6 text-blue-600 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Exhibition Analytics Summary</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center">
              <PhotoIcon className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-600">Total Exhibitions</p>
                <p className="text-2xl font-bold text-blue-900">{summary.totalExhibitions}</p>
              </div>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center">
              <EyeIcon className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-green-600">Total Views</p>
                <p className="text-2xl font-bold text-green-900">{summary.totalViews}</p>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center">
              <ShareIcon className="h-8 w-8 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-purple-600">Total Shares</p>
                <p className="text-2xl font-bold text-purple-900">{summary.totalShares}</p>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center">
              <PrinterIcon className="h-8 w-8 text-orange-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-orange-600">Total Prints</p>
                <p className="text-2xl font-bold text-orange-900">{summary.totalPrints}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Creation Trends</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">This Week:</span>
                <span className="font-medium">{summary.creationTrends.thisWeek}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">This Month:</span>
                <span className="font-medium">{summary.creationTrends.thisMonth}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Average Size:</span>
                <span className="font-medium">{summary.averageExhibitionSize} artworks</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Top Performers</h3>
            <div className="space-y-3">
              {summary.mostPopularExhibition && (
                <div>
                  <p className="text-sm text-gray-600">Most Popular Exhibition:</p>
                  <p className="font-medium truncate">{summary.mostPopularExhibition.title}</p>
                  <p className="text-xs text-gray-500">{summary.mostPopularExhibition.views} views</p>
                </div>
              )}
              
              {summary.mostPopularArtwork && (
                <div>
                  <p className="text-sm text-gray-600">Most Popular Artwork:</p>
                  <p className="font-medium truncate">{summary.mostPopularArtwork.title}</p>
                  <p className="text-xs text-gray-500">
                    by {summary.mostPopularArtwork.artist} • {summary.mostPopularArtwork.views} views
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!exhibition || !analytics) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <ChartBarIcon className="h-6 w-6 text-gray-400 mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Exhibition Analytics</h3>
        </div>
        <p className="text-gray-500">No analytics data available yet. Analytics will appear after the exhibition receives views.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <ChartBarIcon className="h-6 w-6 text-blue-600 mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Exhibition Analytics</h3>
        </div>
        <div className="flex space-x-2">
          {[7, 14, 30].map((days) => (
            <button
              key={days}
              onClick={() => setSelectedPeriod(days as 7 | 14 | 30)}
              className={`px-3 py-1 text-sm rounded-md ${
                selectedPeriod === days
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {days}d
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <EyeIcon className="h-6 w-6 text-blue-600 mx-auto mb-1" />
          <p className="text-2xl font-bold text-blue-900">{analytics.views}</p>
          <p className="text-xs text-blue-600">Views</p>
        </div>

        <div className="text-center p-3 bg-green-50 rounded-lg">
          <ShareIcon className="h-6 w-6 text-green-600 mx-auto mb-1" />
          <p className="text-2xl font-bold text-green-900">{analytics.shares}</p>
          <p className="text-xs text-green-600">Shares</p>
        </div>

        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <PrinterIcon className="h-6 w-6 text-purple-600 mx-auto mb-1" />
          <p className="text-2xl font-bold text-purple-900">{analytics.prints}</p>
          <p className="text-xs text-purple-600">Prints</p>
        </div>

        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <ArrowTrendingUpIcon className="h-6 w-6 text-orange-600 mx-auto mb-1" />
          <p className="text-2xl font-bold text-orange-900">{getEngagementRate()}%</p>
          <p className="text-xs text-orange-600">Engagement</p>
        </div>
      </div>

      {/* View Trends Chart */}
      {viewTrends.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">View Trends</h4>
          <div className="h-32 flex items-end space-x-1">
            {viewTrends.map((trend) => {
              const maxViews = Math.max(...viewTrends.map(t => t.views));
              const height = maxViews > 0 ? (trend.views / maxViews) * 100 : 0;
              
              return (
                <div key={trend.date} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-blue-500 rounded-t-sm min-h-[2px] transition-all duration-300"
                    style={{ height: `${height}%` }}
                    title={`${trend.views} views on ${formatDate(trend.date)}`}
                  />
                  <span className="text-xs text-gray-500 mt-1 transform rotate-45 origin-left">
                    {formatDate(trend.date)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Popular Artworks */}
      {analytics.popularArtworks.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Most Popular Artworks</h4>
          <div className="space-y-2">
            {analytics.popularArtworks.slice(0, 5).map((artwork, index) => (
              <div key={artwork.artworkId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 mr-2">#{index + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate">{artwork.title}</p>
                    <p className="text-xs text-gray-500">by {artwork.artist}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{artwork.views} views</p>
                  {artwork.averageViewTime > 0 && (
                    <p className="text-xs text-gray-500">{Math.round(artwork.averageViewTime)}s avg</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center text-xs text-gray-500">
          <CalendarIcon className="h-4 w-4 mr-1" />
          Last updated: {analytics.lastViewed.toLocaleDateString()} at {analytics.lastViewed.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};
