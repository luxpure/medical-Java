// components/common/Layout/PageHeader.jsx
import React, { memo } from 'react';

const PageHeader = memo(({ 
  title, 
  subtitle, 
  icon, 
  action,
  className = "" 
}) => {
  return (
    <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${className}`}>
      <div className="flex-1">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="flex-shrink-0">
              {icon}
            </div>
          )}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-gray-600 mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>
      
      {action && (
        <div className="flex-shrink-0">
          {React.isValidElement(action) ? (
            // Si on passe du JSX (notre div de boutons)
            action
          ) : (
            // Si on passe l'objet de bouton standard
            <button
              onClick={action.onClick}
              // AJOUTEZ : flex items-center gap-2 pour l'alignement
              className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:from-blue-700 hover:to-indigo-800 shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              {action.icon}
              <span className="font-medium">{action.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
});

PageHeader.displayName = 'PageHeader';

export default PageHeader;