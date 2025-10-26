// frontend/src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/Login";
import SignupPage from "./pages/Signup";
import HomePage from "./pages/Home"; // <-- RENAMED
import CustomerDashboard from "./pages/CustomerDashboard"; // <-- NEW
import AdminDashboard from "./pages/AdminDashboard"; // <-- NEW
import ProtectedRoute from "./pages/components/ProtectedRoute.jsx";

function App() {
	return (
		<BrowserRouter>
			<Routes>
				{/* Public Routes */}
				<Route path="/login" element={<LoginPage />} />
				<Route path="/signup" element={<SignupPage />} />

				{/* Protected Routes */}
				<Route path="/" element={<ProtectedRoute />}>
					<Route path="/" element={<HomePage />} />
					<Route
						path="/customer-dashboard"
						element={<CustomerDashboard />}
					/>
					<Route
						path="/admin-dashboard"
						element={<AdminDashboard />}
					/>
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;
