import React, { useState, useRef } from 'react';
import { Dialog } from '@headlessui/react';
import { 
  XMarkIcon, 
  PrinterIcon,
  DocumentTextIcon,
  ViewColumnsIcon,
  RectangleStackIcon
} from '@heroicons/react/24/outline';
import type { Exhibition } from '../../types/exhibition';
import { PrintExhibitionView } from './PrintExhibitionView';
import { analyticsManager } from '../../utils/analyticsUtils';

interface PrintExhibitionModalProps {
  exhibition: Exhibition;
  isOpen: boolean;
  onClose: () => void;
}

export const PrintExhibitionModal: React.FC<PrintExhibitionModalProps> = ({
  exhibition,
  isOpen,
  onClose,
}) => {
  const [layout, setLayout] = useState<'grid' | 'slideshow'>('grid');
  const [showPreview, setShowPreview] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Track the print action
    analyticsManager.trackExhibitionPrint(exhibition.id);
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = printRef.current?.innerHTML || '';
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${exhibition.title} - Exhibition Print</title>
          <style>
            ${getPrintStyles()}
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    // Wait for images to load before printing
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 1000);
  };

  const getPrintStyles = () => {
    // Inline the print styles for the print window
    return `
      @media print {
        * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
        body { font-family: 'Times New Roman', serif !important; font-size: 12pt !important; line-height: 1.4 !important; color: #000 !important; background: white !important; margin: 0 !important; padding: 0 !important; }
        .exhibition-print { max-width: none !important; margin: 0 !important; padding: 20pt !important; }
        .exhibition-header { text-align: center; margin-bottom: 30pt; border-bottom: 2pt solid #000; padding-bottom: 15pt; }
        .exhibition-title { font-size: 24pt !important; font-weight: bold !important; margin-bottom: 10pt !important; color: #000 !important; }
        .exhibition-description { font-size: 14pt !important; font-style: italic !important; margin-bottom: 10pt !important; color: #333 !important; }
        .exhibition-meta { font-size: 11pt !important; color: #666 !important; }
        .artwork-print-grid { display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 20pt !important; margin-top: 20pt !important; }
        .artwork-print-item { break-inside: avoid !important; page-break-inside: avoid !important; margin-bottom: 20pt !important; border: 1pt solid #ccc !important; padding: 10pt !important; }
        .artwork-print-image { width: 100% !important; height: auto !important; max-height: 200pt !important; object-fit: contain !important; margin-bottom: 10pt !important; border: 1pt solid #ddd !important; }
        .artwork-print-title { font-size: 14pt !important; font-weight: bold !important; margin-bottom: 5pt !important; color: #000 !important; }
        .artwork-print-artist { font-size: 12pt !important; font-style: italic !important; margin-bottom: 3pt !important; color: #333 !important; }
        .artwork-print-details { font-size: 10pt !important; color: #666 !important; line-height: 1.3 !important; }
        .page-break { page-break-before: always !important; }
        .avoid-break { page-break-inside: avoid !important; }
        .artwork-slideshow-print .artwork-print-item { page-break-before: always !important; grid-column: 1 / -1 !important; text-align: center !important; padding: 40pt !important; }
        .artwork-slideshow-print .artwork-print-image { max-height: 400pt !important; margin: 0 auto 20pt auto !important; display: block !important; }
        .artwork-slideshow-print .artwork-print-title { font-size: 18pt !important; margin-bottom: 10pt !important; }
        .artwork-slideshow-print .artwork-print-artist { font-size: 16pt !important; margin-bottom: 15pt !important; }
        .artwork-slideshow-print .artwork-print-details { font-size: 12pt !important; text-align: left !important; max-width: 400pt !important; margin: 0 auto !important; }
        .curator-notes-print { page-break-before: always !important; padding: 20pt !important; }
        .curator-notes-title { font-size: 18pt !important; font-weight: bold !important; margin-bottom: 15pt !important; border-bottom: 1pt solid #000 !important; padding-bottom: 5pt !important; }
        .curator-notes-content { font-size: 12pt !important; line-height: 1.6 !important; white-space: pre-wrap !important; }
      }
    `;
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-4xl w-full rounded-lg bg-white shadow-xl max-h-[90vh] overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center">
              <PrinterIcon className="h-6 w-6 text-blue-600 mr-2" />
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                Print Exhibition
              </Dialog.Title>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6">
            {/* Print Options */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Print Layout</h3>
              <div className="flex space-x-4">
                <button
                  onClick={() => setLayout('grid')}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    layout === 'grid'
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  <ViewColumnsIcon className="h-4 w-4 mr-2" />
                  Grid Layout
                </button>
                <button
                  onClick={() => setLayout('slideshow')}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    layout === 'slideshow'
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  <RectangleStackIcon className="h-4 w-4 mr-2" />
                  One Per Page
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {layout === 'grid' 
                  ? 'Multiple artworks per page in a grid layout'
                  : 'Each artwork on its own page with detailed information'
                }
              </p>
            </div>

            {/* Preview Toggle */}
            <div className="mb-6">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100"
              >
                <DocumentTextIcon className="h-4 w-4 mr-2" />
                {showPreview ? 'Hide Preview' : 'Show Preview'}
              </button>
            </div>

            {/* Print Preview */}
            {showPreview && (
              <div className="mb-6 border rounded-lg overflow-hidden bg-gray-50">
                <div className="p-4 bg-gray-100 border-b">
                  <h4 className="text-sm font-medium text-gray-900">Print Preview</h4>
                  <p className="text-xs text-gray-600">This is how your exhibition will appear when printed</p>
                </div>
                <div className="max-h-96 overflow-y-auto p-4 bg-white">
                  <div ref={printRef} className="transform scale-50 origin-top-left" style={{ width: '200%' }}>
                    <PrintExhibitionView exhibition={exhibition} layout={layout} />
                  </div>
                </div>
              </div>
            )}

            {/* Hidden print content */}
            <div className="hidden">
              <div ref={printRef}>
                <PrintExhibitionView exhibition={exhibition} layout={layout} />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                <PrinterIcon className="h-4 w-4 mr-2" />
                Print Exhibition
              </button>
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};
