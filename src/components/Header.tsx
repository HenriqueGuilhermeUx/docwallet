import {
  Wallet,
  Plus,
  Search,
  User,
  X,
  CreditCard,
  Car,
  Fingerprint,
  Plane,
  CheckSquare,
  Briefcase,
  Heart,
  Syringe,
  FileText,
  File,
  LogOut,
  Brain,
  Zap
} from 'lucide-react';
import { BackendUser } from '../lib/backendSession';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  'id-card': CreditCard,
  'car': Car,
  'fingerprint': Fingerprint,
  'plane': Plane,
  'check-square': CheckSquare,
  'briefcase': Briefcase,
  'heart': Heart,
  'syringe': Syringe,
  'file-text': FileText,
  'file': File,
};

interface DocumentTypeIconProps {
  iconName: string;
  className?: string;
  size?: number;
}

export const DocumentTypeIcon: React.FC<DocumentTypeIconProps> = ({
  iconName,
  className = '',
  size = 24
}) => {
  const IconComponent = iconMap[iconName] || File;
  return <IconComponent className={className} size={size} />;
};

interface HeaderProps {
  onAddClick: () => void;
  user?: BackendUser | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onAddClick, user, onLogout }) => {
  const userInitial = user?.email?.[0]?.toUpperCase() || 'U';
  const userLabel = user?.email?.split('@')[0] || 'Conta';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 safe-top">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          <a href="/" className="flex items-center gap-3 shrink-0 min-w-0">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center shadow-md shrink-0">
              <Wallet className="text-white" size={22} />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-slate-800 truncate">DocWallet</h1>
              <p className="text-xs text-slate-500 truncate">documentos que viram ação</p>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-600">
            <a href="/" className="hover:text-primary">Inbox</a>
            <a href="/inteligencia" className="hover:text-primary inline-flex items-center gap-1"><Brain size={15} /> Pendências</a>
            <a href="/assinaturas" className="hover:text-primary">Assinar</a>
            <a href="/modelos" className="hover:text-primary">Contratos</a>
            <a href="/equipe" className="hover:text-primary">Equipe</a>
            <a href={user ? '/como-usar' : '/casos-de-uso'} className="hover:text-primary">{user ? 'Como usar' : 'Casos de uso'}</a>
            <a href="/docflow" className="hover:text-primary inline-flex items-center gap-1"><Zap size={15} /> Automatizar</a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onAddClick}
              className="hidden sm:flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-full font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
            >
              <Plus size={18} />
              <span>{user ? 'Adicionar' : 'Entrar'}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-medium text-slate-700 max-w-[170px] truncate">
                    {userLabel}
                  </span>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="text-xs text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1"
                  >
                    <LogOut size={12} />
                    Sair
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Sair da conta"
                  title="Sair"
                  className="min-w-11 min-h-11 w-11 h-11 bg-secondary text-white rounded-full flex items-center justify-center active:scale-95 shadow-sm"
                >
                  <span className="font-semibold">{userInitial}</span>
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  className="sm:hidden min-h-11 px-3 rounded-full border border-slate-200 text-slate-700 bg-white flex items-center gap-1 text-sm font-semibold active:scale-95"
                  aria-label="Sair da conta"
                >
                  <LogOut size={16} />
                  Sair
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onAddClick}
                className="w-11 h-11 bg-slate-100 rounded-full flex items-center justify-center active:scale-95"
                aria-label="Entrar ou cadastrar"
              >
                <User className="text-slate-600" size={20} />
              </button>
            )}
          </div>
        </div>

        <nav className="lg:hidden flex items-center gap-2 overflow-x-auto pb-3 -mt-1 text-xs font-bold text-slate-600">
          <a href="/" className="shrink-0 px-3 py-2 rounded-full bg-slate-100 text-slate-700">Inbox</a>
          <a href="/inteligencia" className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-full bg-indigo-50 text-indigo-700">
            <Brain size={14} /> Pendências
          </a>
          <a href="/assinaturas" className="shrink-0 px-3 py-2 rounded-full bg-slate-100 text-slate-700">Assinar</a>
          <a href="/modelos" className="shrink-0 px-3 py-2 rounded-full bg-slate-100 text-slate-700">Contratos</a>
          <a href="/equipe" className="shrink-0 px-3 py-2 rounded-full bg-slate-100 text-slate-700">Equipe</a>
          <a href={user ? '/como-usar' : '/casos-de-uso'} className="shrink-0 px-3 py-2 rounded-full bg-emerald-50 text-emerald-700">{user ? 'Como usar' : 'Casos de uso'}</a>
          <a href="/docflow" className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-full bg-violet-50 text-violet-700">
            <Zap size={14} /> Automatizar
          </a>
        </nav>
      </div>
    </header>
  );
};

export const Hero: React.FC<{ documentCount: number; onAddClick: () => void }> = ({
  documentCount,
  onAddClick
}) => {
  return (
    <section className="bg-gradient-to-br from-primary via-primary-dark to-indigo-700 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Documentos, inteligência e processos sob seu controle
            </h2>
            <p className="text-indigo-100">
              {documentCount > 0
                ? `${documentCount} documento${documentCount > 1 ? 's' : ''} salvo${documentCount > 1 ? 's' : ''}`
                : 'Adicione seus primeiros documentos'
              }
            </p>
          </div>
          <button
            onClick={onAddClick}
            className="sm:hidden flex items-center justify-center gap-2 bg-white text-primary px-6 py-3 rounded-full font-semibold transition-all duration-200 hover:shadow-lg active:scale-95 w-full"
          >
            <Plus size={20} />
            <span>Adicionar Documento</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export const SearchBar: React.FC<{
  value: string;
  onChange: (value: string) => void
}> = ({ value, onChange }) => {
  return (
    <div className="bg-white mx-4 sm:mx-6 lg:mx-8 -mt-6 rounded-xl shadow-card p-1 flex items-center gap-2">
      <Search className="text-slate-400 ml-3" size={20} />
      <input
        type="text"
        placeholder="Buscar documentos..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 py-3 px-2 outline-none text-slate-700 placeholder-slate-400 bg-transparent"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X className="text-slate-400" size={16} />
        </button>
      )}
    </div>
  );
};

export { Wallet, Plus, Search };
