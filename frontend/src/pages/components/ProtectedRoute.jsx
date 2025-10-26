// frontend/src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../../firebaseConfig.js";

const ProtectedRoute = () => {
	// You need to install this hook: npm install react-firebase-hooks
	const [user, loading] = useAuthState(auth);

	if (loading) {
		// You can replace this with a nice loading spinner
		return <div>Loading...</div>;
	}

	if (!user) {
		// User is not authenticated, redirect to login page
		return <Navigate to="/login" />;
	}

	// User is authenticated, render the child route (e.g., HomePage)
	return <Outlet />;
};

export default ProtectedRoute;
