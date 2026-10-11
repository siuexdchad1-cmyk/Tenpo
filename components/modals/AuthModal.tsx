'use client';

import React from 'react';
import { AccountModal } from './AccountModal';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = (props) => {
  return <AccountModal {...props} />;
};

export { AccountModal };
