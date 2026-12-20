import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { EXHIBITS } from '../hooks/useExhibits';
import { suggestWords } from '../lib/nameMap';
import { NameMapPage } from './NameMapPage';

function renderMap() {
  return render(
    <MemoryRouter>
      <NameMapPage />
    </MemoryRouter>,
  );
}

describe('NameMapPage', () => {
  it('suggests verified exhibit names hidden in the letter field', () => {
    renderMap();
    const picks = suggestWords(
      EXHIBITS.map((exhibit) => ({ id: exhibit.id, name: exhibit.name })),
      1985,
      4,
    );
    expect(screen.getByRole('heading', { name: 'Name Map' })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`${EXHIBITS.length} names`))).toBeInTheDocument();
    for (const pick of picks) {
      expect(screen.getByRole('button', { name: pick.name })).toBeInTheDocument();
    }
  });

  it('opens a peek card on double-click with photo, description, and exhibit link', () => {
    renderMap();
    const sample = suggestWords(
      EXHIBITS.map((exhibit) => ({ id: exhibit.id, name: exhibit.name })),
      1985,
      4,
    )[0]!;
    const exhibit = EXHIBITS.find((item) => item.id === sample.id)!;
    const target = screen.getByRole('button', { name: sample.name });
    fireEvent.click(target);
    fireEvent.doubleClick(target);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(exhibit.name);
    expect(dialog).toHaveTextContent(exhibit.description);
    expect(screen.getByRole('img', { name: exhibit.name })).toHaveAttribute(
      'src',
      expect.stringContaining(exhibit.imagePath),
    );
    expect(screen.getByRole('link', { name: 'Open exhibit' })).toHaveAttribute(
      'href',
      `/exhibit/${exhibit.slug}`,
    );
  });

  it('keeps search, statistics, and the verified coffee link', () => {
    renderMap();
    fireEvent.change(screen.getByPlaceholderText('Find a name…'), { target: { value: 'walkman' } });
    expect(screen.getByPlaceholderText('Find a name…')).toHaveValue('walkman');
    expect(screen.getByRole('button', { name: 'Статистика' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Buy me a coffee' })).toHaveAttribute(
      'href',
      'https://buymeacoffee.com/denislopdev',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Статистика' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Statistics');
    expect(dialog).toHaveTextContent('In spirit of');
    expect(screen.getByRole('link', { name: 'Plain Sight' })).toHaveAttribute(
      'href',
      'https://motion-pieces.pages.dev/plain-sight/',
    );
  });
});
