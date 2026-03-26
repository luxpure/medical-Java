// components/NotificationList.jsx
import React, { memo } from 'react';
import { Bell, ChevronLeft, ChevronRight } from 'lucide-react';
import NotificationCard from './NotificationCard';

const Pagination = memo(({ 
  currentPage, 
  totalPages, 
  onPageChange,
  totalItems,
  itemsPerPage 
}) => {
  const pageNumbers = [];
  const maxVisiblePages = 5;

  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  const indexOfFirstItem = (currentPage - 1) * itemsPerPage + 1;
  const indexOfLastItem = Math.min(currentPage * itemsPerPage, totalItems);

  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-gray-50/50 border-t border-gray-200 gap-4">
      <div className="text-sm text-gray-600">
        Affichage de <span className="font-semibold">{indexOfFirstItem}</span> à{' '}
        <span className="font-semibold">{indexOfLastItem}</span> sur{' '}
        <span className="font-semibold">{totalItems}</span> notifications
      </div>
      
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className={`p-2 rounded-lg border transition-all duration-200 ${
            currentPage === 1
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'
          }`}
        >
          <ChevronLeft size={18} />
        </button>

        {pageNumbers.map(number => (
          <button
            key={number}
            onClick={() => onPageChange(number)}
            className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
              currentPage === number
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'
            }`}
          >
            {number}
          </button>
        ))}

        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className={`p-2 rounded-lg border transition-all duration-200 ${
            currentPage === totalPages
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'
          }`}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
});

Pagination.displayName = 'Pagination';

const EmptyState = memo(({ hasFilters }) => (
  <div className="text-center py-16">
    <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
      <Bell className="text-gray-400" size={40} />
    </div>
    <h3 className="text-2xl font-bold text-gray-900 mb-3">
      Aucune notification trouvée
    </h3>
    <p className="text-gray-600 max-w-md mx-auto">
      {hasFilters 
        ? "Aucune notification ne correspond à vos critères de recherche."
        : "Vous n'avez aucune notification pour le moment."}
    </p>
  </div>
));

EmptyState.displayName = 'EmptyState';

const NotificationList = memo(({
  notifications,
  onMarkAsRead,
  onDelete,
  getTypeConfig,
  formatDate,
  isNotificationSelected,
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  hasFilters
}) => {
  if (notifications.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <EmptyState hasFilters={hasFilters} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="divide-y divide-gray-100">
        {notifications.map((notification) => (
          <NotificationCard
            key={notification.notification_id}
            notification={notification}
            typeConfig={getTypeConfig(notification.type)}
            isSelected={isNotificationSelected(notification)}
            onMarkAsRead={onMarkAsRead}
            onDelete={onDelete}
            formatDate={formatDate}
          />
        ))}
      </div>
      
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        totalItems={notifications.length}
        itemsPerPage={itemsPerPage}
      />
    </div>
  );
});

NotificationList.displayName = 'NotificationList';

export default NotificationList;