import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchPatient } from '../../store/slices/patientsSlice';

export const PatientDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { selectedPatient, isLoading } = useAppSelector((state) => state.patients);

  useEffect(() => {
    if (id) {
      dispatch(fetchPatient(id));
    }
  }, [id, dispatch]);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading patient...</p>
        </div>
      </div>
    );
  }

  if (!selectedPatient) {
    return (
      <div className="p-8">
        <div className="card text-center">
          <p className="text-gray-600">Patient not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {selectedPatient.firstName} {selectedPatient.lastName}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Personal Information</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-gray-600">Patient ID</dt>
                <dd className="font-medium">{selectedPatient.patientNumber}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Date of Birth</dt>
                <dd className="font-medium">{selectedPatient.dateOfBirth}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Gender</dt>
                <dd className="font-medium">{selectedPatient.gender || 'N/A'}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Phone</dt>
                <dd className="font-medium">{selectedPatient.phone}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Email</dt>
                <dd className="font-medium">{selectedPatient.email || 'N/A'}</dd>
              </div>
            </dl>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold mb-4">Medical History</h2>
            <p className="text-gray-600">No medical history available</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <button className="btn btn-primary w-full">Book Appointment</button>
              <button className="btn btn-secondary w-full">View History</button>
              <button className="btn btn-secondary w-full">Edit Profile</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
