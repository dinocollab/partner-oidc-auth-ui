import React from 'react';
import { useOidcLogin } from './hooks';
import { LoadingDispatchProps, LoginProps } from './types';

export const LoginBase: React.FC<LoadingDispatchProps & LoginProps> = ({ action, ChangeStatus }) => {
  const { message } = useOidcLogin({ action, onChangeStatus: ChangeStatus });

  if (message) {
    return <div>{message}</div>;
  }
  return null;
};
