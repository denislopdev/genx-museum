import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CategoryCard } from './CategoryCard';
import { CATEGORIES } from '../data/categories';

describe('CategoryCard', () => {
  it('renders category name and count', () => {
    render(
      <MemoryRouter>
        <CategoryCard category={CATEGORIES[0]!} count={12} />
      </MemoryRouter>,
    );
    expect(screen.getByText(CATEGORIES[0]!.name)).toBeInTheDocument();
    expect(screen.getByText('12 exhibits')).toBeInTheDocument();
  });
});
