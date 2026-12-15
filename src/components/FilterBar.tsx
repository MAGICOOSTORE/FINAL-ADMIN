import { Search, X } from 'lucide-react';
import { mergeFilterCategories } from '../utils/productUtils';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  categories: string[];
  filteredCount: number;
  totalCount: number;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  filteredCount,
  totalCount,
}: FilterBarProps) {
  const allTabs = ['Tous', ...mergeFilterCategories(categories)];
  const isFiltered = Boolean(searchQuery.trim()) || selectedCategory !== 'Tous';

  return (
    <section
      aria-label="Recherche et filtres"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="product-search-input" className="sr-only">
            Rechercher un produit par nom
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="product-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher un produit par nom..."
            className="w-full h-12 sm:h-11 pl-10 pr-11 rounded-xl sm:rounded-lg bg-slate-50 border border-slate-200 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Effacer la recherche"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
          {isFiltered ? (
            <span>
              {filteredCount} résultat{filteredCount > 1 ? 's' : ''} sur {totalCount}
            </span>
          ) : (
            <span>
              {totalCount} produit{totalCount > 1 ? 's' : ''} au catalogue
            </span>
          )}
        </div>
      </div>

      <div
        className="flex items-center gap-2 sm:gap-1.5 overflow-x-auto no-scrollbar scroll-smooth snap-x pb-0.5 -mx-1 px-1"
        role="tablist"
        aria-label="Filtrer par catégorie"
      >
        {allTabs.map((category) => {
          const isActive =
            selectedCategory.toLocaleUpperCase('fr') === category.toLocaleUpperCase('fr');
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onCategoryChange(category)}
              className={`h-11 sm:h-10 px-4 rounded-xl sm:rounded-lg text-[13px] sm:text-xs font-semibold transition-[colors,transform] duration-150 active:scale-[0.97] sm:active:scale-100 snap-start whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </section>
  );
}
