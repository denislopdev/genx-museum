import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { EXHIBITS } from '../hooks/useExhibits';
import { NameMapPage } from './NameMapPage';

function renderMap() {
  return render(
    <MemoryRouter>
      <NameMapPage />
    </MemoryRouter>,
  );
}

describe('NameMapPage', () => {
  it('renders verified exhibit names as text, not invented labels', () => {
    renderMap();
    const sample = EXHIBITS[0]!;
    expect(screen.getByRole('heading', { name: 'Name Map' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: sample.name }).length).toBeGreaterThan(0);
    expect(screen.getByText(`${EXHIBITS.length} names`)).toBeInTheDocument();
  });

  it('opens a peek card on double-click with photo, description, and exhibit link', () => {
    renderMap();
    const sample = EXHIBITS.find((e) => e.slug === 'sony-walkman') || EXHIBITS[0]!;
    const buttons = screen.getAllByRole('button', { name: sample.name });
    const target = buttons[1] || buttons[0]!;
    fireEvent.click(target);
    fireEvent.click(target);
    fireEvent.doubleClick(target);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(sample.name);
    expect(dialog).toHaveTextContent(sample.description);
    expect(screen.getByRole('img', { name: sample.name })).toHaveAttribute(
      'src',
      expect.stringContaining(sample.imagePath),
    );
    expect(screen.getByRole('link', { name: 'Open exhibit' })).toHaveAttribute(
      'href',
      `/exhibit/${sample.slug}`,
    );
  });

  it('filters names from the search field', () => {
    renderMap();
    fireEvent.change(screen.getByPlaceholderText('Find a name…'), { target: { value: 'walkman' } });
    expect(screen.getByText(/matching/)).toBeInTheDocument();
  });
});
