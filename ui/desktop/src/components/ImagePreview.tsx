import { useState } from 'react';
import { defineMessages, useIntl } from '../i18n';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';

const i18n = defineMessages({
  unableToLoad: {
    id: 'imagePreview.unableToLoad',
    defaultMessage: 'Unable to load image',
  },
  altText: {
    id: 'imagePreview.altText',
    defaultMessage: 'goose image',
  },
  clickToCollapse: {
    id: 'imagePreview.clickToCollapse',
    defaultMessage: 'Click to collapse',
  },
  clickToExpand: {
    id: 'imagePreview.clickToExpand',
    defaultMessage: 'Click to expand',
  },
  viewFullSize: {
    id: 'imagePreview.viewFullSize',
    defaultMessage: 'View full size',
  },
  viewerTitle: {
    id: 'imagePreview.viewerTitle',
    defaultMessage: 'Image viewer',
  },
});

interface ImagePreviewProps {
  src: string;
}

export default function ImagePreview({ src }: ImagePreviewProps) {
  const intl = useIntl();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="text-red-500 text-xs italic mt-1 mb-1">
        {intl.formatMessage(i18n.unableToLoad)}
      </div>
    );
  }

  const altText = intl.formatMessage(i18n.altText);

  return (
    <div className={`image-preview mt-2 mb-2`}>
      <img
        src={src}
        alt={altText}
        onError={() => setError(true)}
        onClick={() => setIsExpanded(!isExpanded)}
        className={`rounded border border-border-primary cursor-pointer hover:border-border-primary transition-all ${
          isExpanded ? 'max-w-full max-h-96' : 'max-h-40 max-w-40'
        }`}
        style={{ objectFit: 'contain' }}
      />
      <div className="text-xs text-text-secondary mt-1 flex items-center gap-2">
        <span>
          {isExpanded
            ? intl.formatMessage(i18n.clickToCollapse)
            : intl.formatMessage(i18n.clickToExpand)}
        </span>
        <button
          type="button"
          onClick={() => setIsViewerOpen(true)}
          className="underline underline-offset-2 cursor-pointer hover:text-text-primary"
        >
          {intl.formatMessage(i18n.viewFullSize)}
        </button>
      </div>
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] overflow-hidden border-none bg-black/90 p-3 sm:max-w-[calc(100vw-2rem)]"
        >
          <DialogTitle className="sr-only">{intl.formatMessage(i18n.viewerTitle)}</DialogTitle>
          <div className="max-h-[calc(100vh-5rem)] overflow-auto">
            <img src={src} alt={altText} className="mx-auto block max-h-none max-w-none" />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
