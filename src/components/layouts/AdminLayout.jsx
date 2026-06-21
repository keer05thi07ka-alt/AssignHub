import React from 'react';
import AdminSidebar from '../AdminSidebar';
import MobileHeader from '../MobileHeader';
import '../../styles/Layout.css';

const AdminLayout = ({ children }) => {
  return (
    <div className="layout">
      <AdminSidebar />
      <main className="layout__main">
        <MobileHeader role="admin" />
        <div className="layout__content">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;

