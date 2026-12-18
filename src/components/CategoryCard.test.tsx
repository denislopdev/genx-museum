import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CategoryCard } from './CategoryCard';
import { CATEGORIES } from '../data/categories';

describe('CategoryCard', () => {
  it('renders category name, count, and photo cover', () => {
    const category = CATEGORIES[0]!;
    render(
      <MemoryRouter>
        <CategoryCard category={category} count={12} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: `${category.name}, 12 exhibits` })).toBeInTheDocument();
    expect(screen.getByText(category.name)).toBeInTheDocument();
    const img = screen.getByRole('presentation', { hidden: true }) as HTMLImageElement | null;
    const photo = document.querySelector('.cat-card__photo') as HTMLImageElement;
    expect(photo).toBeTruthy();
    expect(photo.getAttribute('src')).toContain(category.coverImagePath);
    expect(img || photo).toBeTruthy();
  });
});
