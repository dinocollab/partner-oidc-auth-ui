import React from 'react';
import { useOidcLogout } from './hooks';
import { LoadingDispatchProps, LogoutProps } from './types';

export const LogoutBase: React.FC<LoadingDispatchProps & LogoutProps> = ({ action, ChangeStatus }) => {
  const { message } = useOidcLogout({ action, onChangeStatus: ChangeStatus });

  if (message) {
    return <div>{message}</div>;
  }
  return null;
};
