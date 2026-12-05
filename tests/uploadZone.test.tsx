import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { UploadZone } from '../src/components/UploadZone';
import { en } from '../src/i18n/en';

function getDropzone(container: HTMLElement): Element {
  const dropzone = container.querySelector('[class*="border-dashed"]');
  if (!dropzone) {
    throw new Error('Upload dropzone was not rendered.');
  }
  return dropzone;
}

describe('UploadZone', () => {
  it('accepts files from the picker and drag-and-drop and resets the file input', () => {
    const onFilesSelected = vi.fn();
    const file = new File(['report'], 'report.pdf', {
      type: 'application/pdf',
    });
    const { container } = render(
      <UploadZone
        files={[]}
        onFilesSelected={onFilesSelected}
        onRemoveFile={vi.fn()}
        t={en.upload}
      />,
    );
    const input = screen.getByLabelText(en.upload.dropzoneTitle);

    fireEvent.change(input, { target: { files: [file] } });
    expect(onFilesSelected).toHaveBeenLastCalledWith([file]);
    expect(input).toHaveValue('');

    const dropzone = getDropzone(container);
    fireEvent.dragOver(dropzone);
    expect(dropzone).toHaveClass('border-[#0F766E]');
    fireEvent.dragLeave(dropzone);
    expect(dropzone).not.toHaveClass('border-[#0F766E]');

    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });
    expect(onFilesSelected).toHaveBeenLastCalledWith([file]);
  });

  it('does not open the picker or accept dropped files while disabled', () => {
    const onFilesSelected = vi.fn();
    const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click');
    const file = new File(['report'], 'report.pdf', {
      type: 'application/pdf',
    });
    const { container } = render(
      <UploadZone
        files={[]}
        onFilesSelected={onFilesSelected}
        onRemoveFile={vi.fn()}
        t={en.upload}
        disabled
      />,
    );
    const dropzone = getDropzone(container);

    fireEvent.click(
      screen.getByRole('button', { name: en.upload.chooseFiles }),
    );
    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });

    expect(clickSpy).not.toHaveBeenCalled();
    expect(onFilesSelected).not.toHaveBeenCalled();
    clickSpy.mockRestore();
  });
});
