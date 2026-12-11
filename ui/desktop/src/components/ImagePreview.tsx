import { useRef, useState } from 'react';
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
  clickToExpand: {
    id: 'imagePreview.clickToExpand',
    defaultMessage: 'Click to expand',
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
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [error, setError] = useState(false);
  // eslint-disable-next-line no-undef -- HTMLImageElement is not in eslint.config.js's manual globals list
  const thumbnailRef = useRef<HTMLImageElement>(null);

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
        ref={thumbnailRef}
        src={src}
        alt={altText}
        onError={() => setError(true)}
        onClick={() => setIsViewerOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsViewerOpen(true);
          }
        }}
        tabIndex={0}
        role="button"
        aria-haspopup="dialog"
        className="rounded border border-border-primary cursor-pointer hover:border-border-primary transition-all max-h-40 max-w-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        style={{ objectFit: 'contain' }}
      />
      <div className="text-xs text-text-secondary mt-1">
        {intl.formatMessage(i18n.clickToExpand)}
      </div>
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            thumbnailRef.current?.focus();
          }}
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
