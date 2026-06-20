import React from 'react';
import StudentSidebar from '../StudentSidebar';
import '../../styles/Layout.css';

const StudentLayout = ({ children }) => {
  return (
    <div className="layout">
      <StudentSidebar />
      <main className="layout__main">
        <div className="layout__content">{children}</div>
      </main>
    </div>
  );
};

export default StudentLayout;
