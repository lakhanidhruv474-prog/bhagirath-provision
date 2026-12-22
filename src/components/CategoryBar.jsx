import React, { useEffect, useRef, useState } from 'react';
import {
  Star,
  ShoppingBasket,
  Wheat,
  Bean,
  Flame,
  Soup,
  CookingPot,
  Coffee,
  Hexagon,
  Droplets,
  Cookie,
  Nut,
  Smile,
  Bath,
  Sparkles,
  LayoutGrid,
  ChevronDown,
  Check,
} from 'lucide-react';

const ICON_MAP = {
  star: Star,
  basket: ShoppingBasket,
  wheat: Wheat,
  bean: Bean,
  flame: Flame,
  soup: Soup,
  cooking_pot: CookingPot,
  coffee: Coffee,
  hexagon: Hexagon,
  droplet: Droplets,
  cookie: Cookie,
  nut: Nut,
  smile: Smile,
  bath: Bath,
  sparkles: Sparkles,
};

export function CategoryBar({ t, lang, categories, selectedCategory, onSelect }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const activeCat = categories.find((c) => c.id === selectedCategory);
  const ActiveIcon = activeCat ? ICON_MAP[activeCat.icon] || LayoutGrid : LayoutGrid;
  const activeLabel = activeCat ? (lang === 'gu' ? activeCat.nameGu : activeCat.nameEn) : t.allCategories;

  const choose = (id) => {
    onSelect(id);
    setOpen(false);
  };

  return (
    <div className="category-dropdown-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`category-dropdown-btn ${open ? 'open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <ActiveIcon size={16} />
        <span>
          {t.categoriesLabel}: <strong>{activeLabel}</strong>
        </span>
        <ChevronDown size={16} className={`category-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="category-dropdown-menu" role="listbox" aria-label="Product categories">
          <button
            type="button"
            role="option"
            aria-selected={selectedCategory === 'all'}
            className={`category-menu-item ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => choose('all')}
          >
            <span className="category-menu-left">
              <LayoutGrid size={16} />
              <span>{t.allCategories}</span>
            </span>
            {selectedCategory === 'all' && <Check size={15} />}
          </button>

          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || LayoutGrid;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`category-menu-item ${isSelected ? 'active' : ''}`}
                onClick={() => choose(cat.id)}
              >
                <span className="category-menu-left">
                  <Icon size={16} />
                  <span>{lang === 'gu' ? cat.nameGu : cat.nameEn}</span>
                </span>
                {isSelected && <Check size={15} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
