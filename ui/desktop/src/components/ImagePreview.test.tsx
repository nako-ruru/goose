import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { IntlTestWrapper } from '../i18n/test-utils';
import ImagePreview from './ImagePreview';

const SRC = 'data:image/png;base64,AAAA';

const renderWithIntl = (ui: React.ReactElement) => render(ui, { wrapper: IntlTestWrapper });

describe('ImagePreview', () => {
  it('renders the inline thumbnail at a fixed size', () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    const thumbnail = screen.getByRole('button', { name: 'goose image' });
    expect(thumbnail.className).toContain('max-h-40');
    expect(screen.getByText('Click to expand')).toBeInTheDocument();
  });

  it('opens a viewer at the natural image size on click', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    const thumbnail = screen.getByRole('button', { name: 'goose image' });
    await userEvent.click(thumbnail);

    const viewer = screen.getByRole('dialog');
    const viewerImage = within(viewer).getByRole('img', { name: 'goose image' });
    // Unconstrained so the original resolution is visible.
    expect(viewerImage.className).toContain('max-w-none');
    expect(viewerImage.className).toContain('max-h-none');
    expect(viewerImage).toHaveAttribute('src', SRC);

    // The thumbnail stays collapsed: there is no intermediate inline state.
    expect(thumbnail.className).toContain('max-h-40');
    expect(thumbnail.className).not.toContain('max-h-96');
  });

  it('closes the viewer on Escape and restores focus to the thumbnail', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    const thumbnail = screen.getByRole('button', { name: 'goose image' });
    await userEvent.click(thumbnail);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(document.activeElement).toBe(thumbnail));
  });

  it('closes the viewer via the close button', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    await userEvent.click(screen.getByRole('button', { name: 'goose image' }));
    const closeButton = within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' });
    await userEvent.click(closeButton);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the viewer with Enter on a focused thumbnail', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    const thumbnail = screen.getByRole('button', { name: 'goose image' });
    thumbnail.focus();
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows an error message when the image fails to load', () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    const thumbnail = screen.getByRole('button', { name: 'goose image' });
    fireEvent.error(thumbnail);

    expect(screen.getByText('Unable to load image')).toBeInTheDocument();
  });
});
