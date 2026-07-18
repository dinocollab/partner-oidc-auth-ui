import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
(window as any).env = { PUBLIC_URL: '/admin' };
ReactDOM.render(
  <React.StrictMode>
    <BrowserRouter basename='/admin'>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
  document.getElementById('root')
);
