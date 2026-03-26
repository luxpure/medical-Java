// components/common/UI/DataTable.jsx
import React, { memo } from 'react';
import { Loader } from 'lucide-react';

const DataTable = memo(({ 
  columns, 
  data, 
  loading, 
  emptyMessage = "Aucune donnée disponible",
  emptyIcon,
  emptyAction,
  renderRow,
  className = "" 
}) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-24 text-center">
          <Loader className="h-10 w-10 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-24 text-center">
          {emptyIcon && <div className="mb-4">{emptyIcon}</div>}
          <p className="text-gray-600 text-lg font-medium mb-2">{emptyMessage}</p>
          {emptyAction && <div className="mt-6">{emptyAction}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={index}
                  className={`px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider ${column.className || ''}`}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item, index) => renderRow(item, index))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

DataTable.displayName = 'DataTable';
export default DataTable;