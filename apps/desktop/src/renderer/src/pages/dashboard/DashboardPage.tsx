import { useAppSelector } from '../../hooks/redux';
import { Users, Calendar, FileText, TrendingUp } from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAppSelector((state) => state.auth);

  const stats = [
    { name: 'Total Patients', value: '248', icon: Users, color: 'bg-blue-500' },
    { name: 'Today\'s Appointments', value: '12', icon: Calendar, color: 'bg-green-500' },
    { name: 'Prescriptions', value: '45', icon: FileText, color: 'bg-purple-500' },
    { name: 'Revenue (Month)', value: '$12,450', icon: TrendingUp, color: 'bg-yellow-500' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, Dr. {user?.lastName}!
        </h1>
        <p className="text-gray-600 mt-2">
          Here's what's happening with your clinic today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card">
              <div className="flex items-center gap-4">
                <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Recent Patients</h2>
          <p className="text-gray-600">No recent patients to display.</p>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Upcoming Appointments</h2>
          <p className="text-gray-600">No upcoming appointments.</p>
        </div>
      </div>
    </div>
  );
};
