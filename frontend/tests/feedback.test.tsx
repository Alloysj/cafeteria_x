import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Button } from '../src/components/ui';
import { Drawer } from '../src/components/Drawer';
import { FoodImage } from '../src/components/FoodImage';
import {
  EmptyState,
  ErrorState,
  UnavailableState,
} from '../src/components/feedback';

describe('feedback and overlays', () => {
  it('separates empty, unavailable and error states with an explicit retry', () => {
    let retries = 0;
    render(
      <>
        <EmptyState title="No matches" description="Try another search." />
        <UnavailableState
          title="Coming next"
          description="Ordering is not connected."
        />
        <ErrorState message="Offline" retry={() => retries++} />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'No matches' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Coming next' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('Offline');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retries).toBe(1);
  });
  it('unmounts closed drawer content and restores trigger focus', () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open</Button>
          <Drawer
            title="Test drawer"
            open={open}
            onClose={() => setOpen(false)}
          >
            <p>Drawer contents</p>
          </Drawer>
        </>
      );
    }
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Close test drawer' }));
    expect(screen.queryByText('Drawer contents')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });
  it('provides a useful image fallback', () => {
    render(<FoodImage src="/unavailable.jpg" alt="Tea" />);
    fireEvent.error(screen.getByRole('img', { name: 'Tea' }));
    expect(
      screen.getByRole('img', { name: 'Tea: image unavailable' }),
    ).toBeVisible();
  });
});
