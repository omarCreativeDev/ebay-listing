import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { AccountProvider } from './context/AccountContext/AccountContext';

const renderApp = () =>
  render(
    <AccountProvider>
      <App />
    </AccountProvider>
  );

test('shows the default account with the person name, in the selector and page title', () => {
  renderApp();

  expect(screen.getByText(/Active Account:/)).toHaveTextContent('Active Account: Omar (tcg_gems)');
  expect(document.title).toBe('Omar (tcg_gems)');
});

test('switching account updates the active account label and page title', () => {
  renderApp();

  userEvent.click(screen.getByRole('button', { name: 'Soukayna (poke_relics)' }));

  expect(screen.getByText(/Active Account:/)).toHaveTextContent(
    'Active Account: Soukayna (poke_relics)'
  );
  expect(document.title).toBe('Soukayna (poke_relics)');
});

test('asks for a title before anything is generated', () => {
  renderApp();

  expect(screen.getByText('Please enter a title to generate description...')).toBeInTheDocument();
});
