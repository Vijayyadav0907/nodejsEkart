import { Outlet } from 'react-router-dom'
import DashboardSidebar from './DashboardSidebar'

const AdminLayout = () => <main className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-10 md:grid-cols-[220px_1fr]"><DashboardSidebar /><div><Outlet /></div></main>

export default AdminLayout
