import { render } from 'preact';
import AstroApp from './app/AstroApp';
import './shared/styles/tokens.css';
const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');
render(<AstroApp />, root);
