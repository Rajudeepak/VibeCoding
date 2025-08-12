import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white shadow-md mt-auto">
      <div className="container mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-gray-500">
          © {new Date().getFullYear()} IT Asset Management. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;