import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { MEMORY_TYPES } from '../types';
import { iconFor } from '../components/icons';

export default function WriteTypePage() {
  const nav = useNavigate();

  return (
    <div className="animate-fadeUp">
      <div className="mb-6">
        <button onClick={() => nav(-1)} className="icon-btn -ml-2 mb-4" aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title">New memory</h1>
        <p className="mt-1.5 text-sm text-muted">What kind of memory do you want to create?</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {MEMORY_TYPES.map((type) => {
          const Icon = iconFor(type.icon);
          return (
            <Link
              key={type.key}
              to={`/write/${type.key}`}
              className="group card flex flex-col p-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.12] sm:p-5"
            >
              <span
                className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl transition group-hover:scale-105 sm:mb-4"
                style={{ backgroundColor: type.color + '1c' }}
              >
                <Icon size={23} style={{ color: type.color }} />
              </span>
              <span className="text-sm font-semibold text-cream sm:text-[15px]">{type.label}</span>
              <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted sm:text-[13px]">
                {type.description}
              </span>
              <span className="mt-3 hidden items-center gap-1 text-[11px] font-semibold sm:flex" style={{ color: type.color }}>
                Start writing <ChevronRight size={12} />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
