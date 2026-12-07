import { Outlet } from 'react-router-dom';
import { LayoutDashboard, CalendarPlus, ClipboardList, History, User } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

export default function HouseholdLayout() {
  const { user } = useAuth();

  const navItems = [
    { label: 'Dashboard', to: '/dashboard/household', icon: LayoutDashboard, end: true },
    { label: 'Schedule Pickup', to: '/dashboard/household/schedule', icon: CalendarPlus },
    { label: 'My Requests', to: '/dashboard/household/requests', icon: ClipboardList },
    { label: 'Pickup History', to: '/dashboard/household/history', icon: History },
    { label: 'Profile', to: '/dashboard/household/profile', icon: User },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Household'}!`}
      subtitle="Manage your household waste pickups and track environmental impact"
      navItems={navItems}
    >
      <Outlet />
    </DashboardLayout>
  );
}
