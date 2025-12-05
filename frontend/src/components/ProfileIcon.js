import React from 'react';
import { User } from 'lucide-react';

const ProfileIcon = ({ user, size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (user?.profile_picture) {
    return (
      <img
        src={`http://localhost:8000${user.profile_picture}`}
        alt={user.full_name || user.email}
        className={`${sizes[size]} rounded-full object-cover border-2 border-white shadow-sm ${className}`}
      />
    );
  }

  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold border-2 border-white shadow-sm ${className}`}>
      {user?.full_name ? getInitials(user.full_name) : <User size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} />}
    </div>
  );
};

export default ProfileIcon;