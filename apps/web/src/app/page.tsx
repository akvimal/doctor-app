import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Doctor App
          </h1>
          <p className="text-gray-600 mb-8">
            Healthcare Management Platform
          </p>

          <div className="space-y-4">
            <Link
              href="/auth/login"
              className="block w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
            >
              Login to Your Clinic
            </Link>

            <Link
              href="/auth/register"
              className="block w-full py-3 px-4 border-2 border-primary-600 text-primary-600 hover:bg-primary-50 font-medium rounded-lg transition-colors"
            >
              Register New Clinic
            </Link>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Demo Credentials
            </h3>
            <div className="text-xs text-gray-600 space-y-1 bg-gray-50 p-4 rounded">
              <p><strong>Clinic:</strong> demo-clinic</p>
              <p><strong>Email:</strong> admin@democlinic.com</p>
              <p><strong>Password:</strong> password123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
