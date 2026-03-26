// components/common/Layout/LoadingState.jsx
import React from 'react';
import { Loader } from 'lucide-react';

const LoadingState = ({ message = "Chargement..." }) => {
  return (
    <div className="space-y-6 animate-pulse p-6">
      <div className="h-10 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl w-full"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gray-100 p-6 rounded-xl h-96"></div>
        <div className="space-y-6">
          <div className="bg-gray-100 p-6 rounded-xl h-48"></div>
          <div className="bg-gray-100 p-6 rounded-xl h-48"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingState;