// src/components/hotel/CustomerManagement/Components/ExportDropdown/ExportDropdown.jsx
import React from 'react';
import { Menu } from "@headlessui/react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";

const ExportDropdown = ({ onExportExcel, onExportPDF }) => {
  return (
    <Menu as="div" className="relative inline-block text-left">
      <Menu.Button className="px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl hover:from-green-700 hover:to-emerald-800 flex items-center space-x-2 shadow-md hover:shadow-lg transition-all duration-200">
        <Download className="h-5 w-5" />
        <span>Exporter</span>
      </Menu.Button>

      <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
        <div className="py-2">
          <Menu.Item>
            {({ active }) => (
              <button
                onClick={onExportExcel}
                className={`${
                  active ? "bg-gray-100" : ""
                } w-full px-4 py-2 text-sm text-gray-700 flex items-center space-x-2`}
              >
                <FileSpreadsheet className="h-4 w-4 text-green-600" />
                <span>Exporter Excel</span>
              </button>
            )}
          </Menu.Item>

          <Menu.Item>
            {({ active }) => (
              <button
                onClick={onExportPDF}
                className={`${
                  active ? "bg-gray-100" : ""
                } w-full px-4 py-2 text-sm text-gray-700 flex items-center space-x-2`}
              >
                <FileText className="h-4 w-4 text-red-600" />
                <span>Exporter PDF</span>
              </button>
            )}
          </Menu.Item>
        </div>
      </Menu.Items>
    </Menu>
  );
};

export default ExportDropdown;