import React, { memo } from 'react';
import { CheckCircle } from 'lucide-react';
import { CATEGORY_ICONS  } from '../../../../../../../utils/constants/serviceConstants';

const SelectedServicesSummary = memo(({ selectedExtras, formatCurrency, getSelectedServicesTotal }) => {
  if (!selectedExtras?.length) return null;

  return (
    <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-green-100 rounded-lg">
          <CheckCircle className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">
            Services sélectionnés ({selectedExtras.length})
          </h3>
          <p className="text-green-600 mt-1">Ajoutés à votre réservation</p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {selectedExtras.map(extra => {
          const Icon = CATEGORY_ICONS[extra.category] || CATEGORY_ICONS.default;
          return (
            <div 
              key={extra.id} 
              className="flex items-center justify-between p-4 bg-white rounded-lg border shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Icon className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <div className="font-semibold text-gray-800">{extra.name}</div>
                  {extra.quantity > 1 && (
                    <div className="text-sm text-gray-500 mt-1">
                      {extra.quantity} × {formatCurrency(extra.price, extra.currency)}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-green-600 text-lg">
                  {formatCurrency(extra.total, extra.currency)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-green-200">
        <div>
          <div className="font-medium text-gray-700">Total des extras</div>
          <div className="text-sm text-gray-500">
            {selectedExtras.length} service(s)
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-green-700">
            {formatCurrency(getSelectedServicesTotal, 'MAD')}
          </div>
        </div>
      </div>
    </div>
  );
});

SelectedServicesSummary.displayName = 'SelectedServicesSummary';

export default SelectedServicesSummary;