import React from 'react';
import { FaDesktop } from 'react-icons/fa';

const Header = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <FaDesktop className="h-8 w-8 text-indigo-600" />
            <span className="ml-3 text-2xl font-bold text-gray-800">
              IT Asset Dashboard
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;