import { memo } from 'react';
import * as LucideIcons from 'lucide-react';

const CategoryFilter = memo(({ selectedCategory, setSelectedCategory, categories = [] }) => {
  // Compter les services actifs pour "Tous"
  const totalActiveServices = categories.reduce(
    (sum, cat) => sum + (cat.services?.filter(s => s.isActive).length || 0),
    0
  );

  // Fonction pour transformer le nom en composant Lucide
  const getLucideIcon = (iconName) => {
    if (!iconName) return null;
    
    // Nettoyer et formater le nom de l'icône
    const formattedName = iconName
      .replace(/-/g, '') // Enlever les tirets
      .replace(/^\w/, (c) => c.toUpperCase()) // Première lettre majuscule
      + "Icon"; // Ajouter "Icon" à la fin
    
    // Chercher l'icône dans LucideIcons
    const IconComponent = LucideIcons[formattedName];
    
    if (IconComponent) {
      return <IconComponent className="w-5 h-5 mr-2" />;
    }
    
    // Si l'icône n'est pas trouvée, afficher une icône par défaut
    console.warn(`Icône non trouvée: ${iconName}, format recherché: ${formattedName}`);
    return <LucideIcons.HelpCircle className="w-5 h-5 mr-2" />;
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Filtrer par catégorie</h3>
      <div className="flex flex-wrap gap-2">
        {/* Bouton "Tous" */}
        <button
          onClick={() => setSelectedCategory('all')}
          className={`
            flex items-center gap-2 px-4 py-2.5 rounded-lg border font-medium
            transition-all hover:scale-[1.02] active:scale-[0.98]
            ${selectedCategory === 'all'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-md'
              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }
          `}
        >
          <LucideIcons.ListIcon className="w-5 h-5" />
          Tous
          <span className="ml-1 text-xs opacity-75">({totalActiveServices})</span>
        </button>

        {/* Boutons des catégories */}
        {categories.map(category => {
          const activeCount = category.services?.filter(s => s.isActive).length || 0;
          
          if (activeCount === 0) return null; // Ne pas afficher les catégories vides

          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-lg border font-medium
                transition-all hover:scale-[1.02] active:scale-[0.98]
                ${selectedCategory === category.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-md'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }
              `}
            >
              {getLucideIcon(category.icon)}
              {category.name}
              <span className="ml-1 text-xs opacity-75">({activeCount})</span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

CategoryFilter.displayName = 'CategoryFilter';
export default CategoryFilter;