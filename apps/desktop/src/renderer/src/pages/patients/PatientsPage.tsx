import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchPatients } from '../../store/slices/patientsSlice';
import { Plus, Search, User } from 'lucide-react';
import { format } from 'date-fns';

export const PatientsPage = () => {
  const dispatch = useAppDispatch();
  const { list, isLoading, pagination } = useAppSelector((state) => state.patients);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchPatients({ page: 1, limit: 20 }));
  }, [dispatch]);

  const filteredPatients = list.filter((patient) =>
    `${patient.firstName} ${patient.lastName}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-600 mt-2">
            Manage your patient records
          </p>
        </div>
        <button className="btn btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Patient
        </button>
      </div>

      <div className="card mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search patients by name..."
            className="input pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading patients...</p>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="text-center py-12">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No patients found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    Patient ID
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    Age/Gender
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    Phone
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    Registered
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 font-mono text-sm">
                      {patient.patientNumber}
                    </td>
                    <td className="py-3 px-4">
                      {patient.firstName} {patient.lastName}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {patient.gender || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {patient.phone}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {format(new Date(patient.createdAt), 'MMM dd, yyyy')}
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        to={`/patients/${patient.id}`}
                        className="text-primary-600 hover:text-primary-700 font-medium"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && filteredPatients.length > 0 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {filteredPatients.length} of {pagination.total} patients
            </p>
            <div className="flex gap-2">
              <button className="btn btn-secondary">Previous</button>
              <button className="btn btn-secondary">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
