import {createRoot} from 'react-dom/client';
import { PlanProvider } from './hooks/usePlan';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<PlanProvider><App /></PlanProvider>);
