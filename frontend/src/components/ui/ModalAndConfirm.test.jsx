import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from './Modal';
import { ConfirmDialog } from './ConfirmDialog';

describe('Modal Component', () => {
  it('renders correctly when open={true}', () => {
    render(
      <Modal open={true} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal Content')).toBeInTheDocument();
  });

  it('renders correctly when isOpen={true}', () => {
    render(
      <Modal isOpen={true} title="Test IsOpen Modal">
        <div>IsOpen Content</div>
      </Modal>
    );
    expect(screen.getByText('Test IsOpen Modal')).toBeInTheDocument();
  });

  it('does not render when open={false}', () => {
    render(
      <Modal open={false} title="Hidden Modal">
        <div>Hidden Content</div>
      </Modal>
    );
    expect(screen.queryByText('Hidden Modal')).not.toBeInTheDocument();
  });
});

describe('ConfirmDialog Component', () => {
  it('opens and triggers onConfirm and onClose with open={true}', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmDialog
        open={true}
        title="Confirm Delete?"
        description="Are you sure you want to delete this?"
        confirmText="Yes, Delete"
        cancelText="No, Keep"
        onConfirm={onConfirm}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Confirm Delete?')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to delete this?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yes, Delete/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /No, Keep/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
