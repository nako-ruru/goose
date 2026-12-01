import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { IntlTestWrapper } from '../i18n/test-utils';
import ImagePreview from './ImagePreview';

const SRC = 'data:image/png;base64,AAAA';

const renderWithIntl = (ui: React.ReactElement) => render(ui, { wrapper: IntlTestWrapper });

describe('ImagePreview', () => {
  it('toggles between the collapsed and expanded inline states', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    const image = screen.getByRole('img', { name: 'goose image' });
    expect(image.className).toContain('max-h-40');
    expect(screen.getByText('Click to expand')).toBeInTheDocument();

    await userEvent.click(image);

    expect(image.className).toContain('max-h-96');
    expect(screen.getByText('Click to collapse')).toBeInTheDocument();
  });

  it('opens a full-size viewer at the natural image size', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    await userEvent.click(screen.getByRole('button', { name: 'View full size' }));

    const viewer = screen.getByRole('dialog');
    expect(viewer).toBeInTheDocument();

    const viewerImage = within(viewer).getByRole('img', { name: 'goose image' });
    // The viewer image is unconstrained so the original resolution is visible.
    expect(viewerImage.className).toContain('max-w-none');
    expect(viewerImage.className).toContain('max-h-none');
    expect(viewerImage).toHaveAttribute('src', SRC);
  });

  it('closes the viewer on Escape', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    await userEvent.click(screen.getByRole('button', { name: 'View full size' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the inline expand toggle working while the viewer stays closed', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    await userEvent.click(screen.getByRole('button', { name: 'View full size' }));
    await userEvent.keyboard('{Escape}');

    const image = screen.getByRole('img', { name: 'goose image' });
    await userEvent.click(image);

    expect(image.className).toContain('max-h-96');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows an error message when the image fails to load', async () => {
    renderWithIntl(<ImagePreview src={SRC} />);

    const image = screen.getByRole('img', { name: 'goose image' });
    fireEvent.error(image);

    expect(await screen.findByText('Unable to load image')).toBeInTheDocument();
  });
});
