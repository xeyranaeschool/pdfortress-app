import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import LoadingSpinner from "../pages/general/loadingspinner/LoadingSpinner.jsx";
import API_BASE_URL from "../../apiBaseUrl.js";

export default function CustomerDashboard() {
	const [user, setUser] = useState(null);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);
	const [statements, setStatements] = useState([]);
	const navigate = useNavigate();

	useEffect(() => {
		const currentUser = auth.currentUser;
		if (currentUser) {
			setUser(currentUser);
			fetchStatements(currentUser);
		} else {
			navigate("/login"); // Not logged in
		}
	}, []);

	const handleLogout = () => {
		signOut(auth).then(() => navigate("/login"));
	};

	const fetchStatements = async (currentUser) => {
		setLoading(true);
		try {
			const token = await currentUser.getIdToken();
			const res = await fetch(`${API_BASE_URL}/statements`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			if (!res.ok) throw new Error("Failed to fetch statements");
			const data = await res.json();
			setStatements(data);
		} catch (e) {
			setError(e.message);
		}
		setLoading(false);
	};

	const handleDownload = async (statementId) => {
		try {
			const token = await user.getIdToken();
			const res = await fetch(
				`${API_BASE_URL}/statements/${statementId}/download`,
				{
					headers: { Authorization: `Bearer ${token}` },
				}
			);
			if (!res.ok) {
				const err = await res.json();
				throw new Error(err.message || "Download failed");
			}
			const data = await res.json();
			window.open(data.downloadUrl, "_blank");
		} catch (e) {
			setError(e.message);
		}
	};

	if (!user) return <LoadingSpinner>Loading</LoadingSpinner>;

	return (
		<div className="container">
			<div className="auth-section">
				<p>Welcome, Customer {user.email}!</p>
				<button onClick={handleLogout}>Logout</button>
				<br />
				<Link to="/">Back to Role Selection</Link>
				{error && <p className="error">{error}</p>}
			</div>

			<div className="customer-section">
				<h2>Your Statements</h2>
				<button
					onClick={() => fetchStatements(user)}
					disabled={loading}>
					{loading ? "Refreshing..." : "Refresh"}
				</button>
				{statements.length === 0 ? (
					<p>You have no statements.</p>
				) : (
					<ul className="statement-list">
						{statements.map((stmt) => (
							<li key={stmt.id}>
								<span>{stmt.fileName}</span>
								<button onClick={() => handleDownload(stmt.id)}>
									Download
								</button>
							</li>
						))}
					</ul>
				)}
			</div>
		</div>
	);
}
