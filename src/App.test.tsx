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

describe('when generating a description fails', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  const generate = () => {
    renderApp();
    userEvent.type(screen.getByLabelText('Enter title'), 'Charizard');
    userEvent.click(screen.getByRole('button', { name: /Generate/ }));
  };

  test('shows a clear message when the backend is unreachable', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    generate();

    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't reach the server");
  });

  test("shows the backend's own error message, and Try again retries", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 502,
        json: async () => ({ error: 'The AI provider is rate limiting requests.' })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ text: 'A lovely Charizard card.' })
      });
    generate();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The AI provider is rate limiting requests.'
    );

    userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('A lovely Charizard card.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    // one request for Generate, one for Try again (Generate used to fire twice)
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});

describe('clearing the title', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ text: 'A lovely Charizard card.' })
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  const generateThen = async () => {
    renderApp();
    userEvent.type(screen.getByLabelText('Enter title'), 'Charizard');
    userEvent.click(screen.getByRole('button', { name: /Generate/ }));
    expect(await screen.findByText('A lovely Charizard card.')).toBeInTheDocument();
  };

  test('with the x button drops the old description before a new title is typed', async () => {
    await generateThen();

    userEvent.click(screen.getByRole('button', { name: 'Clear title' }));
    userEvent.type(screen.getByLabelText('Enter title'), 'Pikachu');

    expect(screen.queryByText('A lovely Charizard card.')).not.toBeInTheDocument();
  });

  test('by deleting the text drops the old description too', async () => {
    await generateThen();

    userEvent.clear(screen.getByLabelText('Enter title'));
    userEvent.type(screen.getByLabelText('Enter title'), 'Pikachu');

    expect(screen.queryByText('A lovely Charizard card.')).not.toBeInTheDocument();
  });
});
