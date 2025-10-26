import React from "react"; // Removed: useState, useEffect
import { useNavigate } from "react-router-dom";
import { Shield, Calendar, ArrowRight } from "lucide-react";
import { auth } from "../firebaseConfig"; // Keep auth for logout
import { signOut } from "firebase/auth";
import "./Home.css"; // Your new CSS file

export default function Home() {
	const navigate = useNavigate();
	// Removed the isAdmin state and useEffect for simplicity

	const navCustomerDashboard = () => {
		navigate("/customer-dashboard");
	};

	const navAdminDashboard = () => {
		navigate("/admin-dashboard");
	};

	const navLogout = () => {
		signOut(auth).then(() => navigate("/login"));
	};

	return (
		<section className="home-page">
			<button id="logout" onClick={navLogout}>
				Logout
			</button>
			<h1>Welcome to PDFortress</h1>
			<h4>
				The complete platform for uploading, storing and management pdf
				statements
			</h4>

			<section className="choose-experience">
				<h1>Choose your experience</h1>
				<p>Access the resources you need to get you there.</p>

				{/* Customer Tile */}
				<section className="role-tile center-tile">
					<div className="icon-circle">
						<Calendar size={40} color="white" />
					</div>
					<h2>Customer</h2>
					<ul>
						<li style={{ color: "grey" }}>
							View personal statements
						</li>
						<li style={{ color: "grey" }}>
							Securely download PDFs
						</li>
					</ul>
					<button id="dashboard" onClick={navCustomerDashboard}>
						Enter Customer Dashboard <ArrowRight size={20} />
					</button>
				</section>

				{/* Admin Tile (UNLOCKED) */}
				{/* The "isAdmin &&" condition has been removed for testing */}
				<section className="role-tile center-tile">
					<div className="icon-circle">
						<Shield size={40} color="white" />
					</div>
					<h2>Admin</h2>
					<ul>
						<li style={{ color: "grey" }}>
							Upload customer statements
						</li>
						<li style={{ color: "grey" }}>User management</li>
					</ul>
					<button id="dashboard" onClick={navAdminDashboard}>
						Enter Admin Dashboard{" "}
						<ArrowRight size={20}></ArrowRight>
					</button>
				</section>
			</section>

			<footer>
				<p>&copy; 2025 PDFortress. All rights reserved.</p>
			</footer>
		</section>
	);
}
