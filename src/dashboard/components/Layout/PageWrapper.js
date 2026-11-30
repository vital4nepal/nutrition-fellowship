import React from 'react';

// The site header and footer surround the dashboard, so this wrapper adds neither.
const PageWrapper = ({ children, title }) => {
  return (
    <div className="bg-gray-50 flex flex-col">
      <div className="container mx-auto px-4 py-6 animate-fadeIn flex-grow">
        {title && (
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-4 md:mb-6">
            {title}
          </h1>
        )}
        {children}
      </div>
    </div>
  );
};

export default PageWrapper;
