import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { AlertCard } from '../src/components/AlertCard';
import { en } from '../src/i18n/en';
import { clearAnalysisCache } from '../src/services/geminiService';

describe('MediMitra UI components and interactions', () => {
  beforeEach(() => {
    clearAnalysisCache();
    vi.restoreAllMocks();
    document.documentElement.lang = 'en';
  });

  it('switches between the 3 tabs with clicks and keyboard arrow keys', async () => {
    const user = userEvent.setup();
    render(<App />);

    const uploadTab = await screen.findByRole('tab', { name: 'Upload' });
    const reportTab = screen.getByRole('tab', { name: 'Health Report' });
    const emergencyTab = screen.getByRole('tab', {
      name: 'Emergency & Doctor',
    });

    expect(uploadTab).toHaveAttribute('aria-selected', 'true');
    expect(
      await screen.findByRole('heading', {
        name: /Your medical history, finally made simple/i,
      }),
    ).toBeInTheDocument();

    // ArrowRight moves to Health Report
    uploadTab.focus();
    fireEvent.keyDown(uploadTab, { key: 'ArrowRight' });
    expect(reportTab).toHaveAttribute('aria-selected', 'true');
    expect(
      await screen.findByRole('heading', { name: /No health report yet/i }),
    ).toBeInTheDocument();

    // Click switches to Emergency & Doctor
    await user.click(emergencyTab);
    expect(emergencyTab).toHaveAttribute('aria-selected', 'true');
    expect(
      await screen.findByRole('heading', {
        name: /Emergency card ready after analysis/i,
      }),
    ).toBeInTheDocument();
  });

  it('rejects unsupported file uploads and shows an accessible alert error naming the file', async () => {
    render(<App />);

    const fileInput = await screen.findByLabelText(
      /Drop prescriptions or lab reports here/i,
    );
    const badFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });

    fireEvent.change(fileInput, { target: { files: [badFile] } });

    const alertBanner = await screen.findByRole('alert');
    expect(alertBanner).toHaveTextContent(/notes\.txt/i);
    expect(alertBanner).toHaveTextContent(/Unsupported file/i);
  });

  it('renders image thumbnail previews with "Uploaded medical record 1" alt text and remove button', async () => {
    const user = userEvent.setup();
    render(<App />);

    const fileInput = await screen.findByLabelText(
      /Drop prescriptions or lab reports here/i,
    );
    const imageFile = new File([new Uint8Array([255, 216, 255])], 'rx.jpg', {
      type: 'image/jpeg',
    });

    fireEvent.change(fileInput, { target: { files: [imageFile] } });

    const preview = await screen.findByAltText('Uploaded medical record 1');
    expect(preview).toBeInTheDocument();

    const removeBtn = screen.getByRole('button', {
      name: /Remove file rx\.jpg/i,
    });
    await user.click(removeBtn);

    await waitFor(() => {
      expect(
        screen.queryByAltText('Uploaded medical record 1'),
      ).not.toBeInTheDocument();
    });
  });

  it('renders Danger Check alerts with explicit text labels alongside icons', () => {
    render(
      <div>
        <AlertCard
          alert={{
            severity: 'high',
            title: 'Duplicate Medicine Detected',
            explanation: 'Two prescriptions contain Paracetamol.',
            action: 'Confirm which single brand to continue.',
          }}
          t={en.report}
        />
        <AlertCard
          alert={{
            severity: 'medium',
            title: 'Missing Allergy Info',
            explanation: 'No allergy list was written on the prescription.',
            action: 'Add known allergies before your next visit.',
          }}
          t={en.report}
        />
        <AlertCard
          alert={{
            severity: 'low',
            title: 'Routine Follow-up',
            explanation: 'Repeat test recommended in 3 months.',
            action: 'Schedule a reminder on your calendar.',
          }}
          t={en.report}
        />
      </div>,
    );

    expect(screen.getByText('High Risk')).toBeInTheDocument();
    expect(screen.getByText('Medium Caution')).toBeInTheDocument();
    expect(screen.getByText('Low Note')).toBeInTheDocument();
    expect(screen.getByText('Duplicate Medicine Detected')).toBeInTheDocument();
    expect(
      screen.getByText('Confirm which single brand to continue.'),
    ).toBeInTheDocument();
  });

  it('updates document language attribute when toggling to Hindi', async () => {
    const user = userEvent.setup();
    render(<App />);

    const hindiBtn = await screen.findByRole('button', { name: /हिन्दी/i });
    await user.click(hindiBtn);

    await waitFor(() => {
      expect(document.documentElement.lang).toBe('hi');
    });
    expect(
      screen.getByRole('heading', {
        name: /आपका मेडिकल इतिहास, अब बिल्कुल आसान।/i,
      }),
    ).toBeInTheDocument();
  });
});
