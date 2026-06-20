import React from 'react';
import AdminSidebar from '../AdminSidebar';
import '../../styles/Layout.css';

const AdminLayout = ({ children }) => {
  return (
    <div className="layout">
      <AdminSidebar />
      <main className="layout__main">
        <div className="layout__content">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
