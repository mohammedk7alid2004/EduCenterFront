import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from './date-picker';

vi.mock('react-i18next', async () => ({
  ...(await vi.importActual<typeof import('react-i18next')>('react-i18next')),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

describe('DatePicker', () => {
  it('renders formatted value, opens custom calendar popover, and commits on Apply', () => {
    const onChange = vi.fn();
    render(
      <DatePicker id="start-date" label="Start Date" value="2026-10-25" onChange={onChange} />,
    );

    const trigger = screen.getByRole('button', { name: 'Start Date' });
    expect(trigger.textContent).toContain('25/10/2026');

    fireEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Start Date' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'datePicker.presets.today' }));
    fireEvent.click(screen.getByRole('button', { name: 'datePicker.apply' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
