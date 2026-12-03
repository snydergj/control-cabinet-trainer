import React from 'react';
import { createRoot } from 'react-dom/client';
import '@xyflow/react/dist/style.css';
import './styles.css';
import { Root } from './App.jsx';

createRoot(document.getElementById('root')).render(<Root />);
