import { Outlet } from 'react-router-dom'
import DashboardSidebar from './DashboardSidebar'

const AdminLayout = () => <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8 md:py-10 lg:px-8"><DashboardSidebar /><div className="min-w-0"><Outlet /></div></main>

export default AdminLayout
