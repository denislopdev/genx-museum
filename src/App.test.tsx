import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it.each(['/names', '/names/'])('sends %s to the museum home', (path) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'GEN X — WE REMEMBER' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Browse the photographs' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Name Map' })).not.toBeInTheDocument();
  });
});
