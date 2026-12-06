import { Bot, LogOut, Moon, Sun } from 'lucide-react';

export default function Navbar({ theme, onToggleTheme, assistantOn, onToggleAssistant, email, onSignOut }) {
  return (
    <header className="nav">
      <div className="nav__brand">
        <span className="brand__mark" aria-hidden="true">Z</span>
        <span className="nav__name">Vemilo AI</span>
      </div>
      <nav className="nav__actions" aria-label="Main">
        <span className="nav__email" title={email}>{email}</span>
        <button type="button" className="nav__btn" onClick={onToggleAssistant} aria-pressed={assistantOn}
                aria-label={assistantOn ? 'Hide assistant' : 'Show assistant'}>
          <Bot size={19} />
        </button>
        <button type="button" className="nav__btn" onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button type="button" className="nav__btn" onClick={onSignOut} aria-label="Log out"><LogOut size={19} /></button>
      </nav>
    </header>
  );
}
