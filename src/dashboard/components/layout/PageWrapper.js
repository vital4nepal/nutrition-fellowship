import React from 'react';

// The site header and footer surround the dashboard, so this wrapper adds neither.
// The width and side padding match the site header.
const PageWrapper = ({ title, children }) => (
  <div className="mx-auto max-w-content animate-fadeIn px-4 py-8 lg:px-6 lg:py-12">
    {title && <h1 className="mb-6 text-2xl text-green lg:mb-8 lg:text-3xl">{title}</h1>}
    {children}
  </div>
);

export default PageWrapper;
