import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import API_BASE_URL from "../../apiBaseUrl.js";
import LoadingSpinner from "../pages/general/loadingspinner/LoadingSpinner.jsx";

export default function AdminDashboard() {
	const [user, setUser] = useState(null);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);
	const [uploadFile, setUploadFile] = useState(null);
	const [uploadCustomerId, setUploadCustomerId] = useState("");
	const [uploadStatus, setUploadStatus] = useState("");
	const navigate = useNavigate();

	useEffect(() => {
		// Set the user on load
		const currentUser = auth.currentUser;
		if (currentUser) {
			setUser(currentUser);
		} else {
			// If no user, go to login
			navigate("/login");
		}
		// Removed the admin role check
	}, []);

	const handleLogout = () => {
		signOut(auth).then(() => navigate("/login"));
	};

	const handleUpload = async () => {
		if (!uploadFile || !uploadCustomerId) {
			setUploadStatus("File and Customer ID are required.");
			return;
		}
		setUploadStatus("Uploading...");
		setLoading(true);

		try {
			// We still get the token, as the endpoint itself is protected
			const token = await user.getIdToken();
			const formData = new FormData();
			formData.append("customerId", uploadCustomerId);
			formData.append("statement", uploadFile, uploadFile.name);

			const res = await fetch(`${API_BASE_URL}/statements`, {
				method: "POST",
				headers: { Authorization: `Bearer ${token}` },
				body: formData,
			});

			const data = await res.json();
			if (!res.ok) {
				throw new Error(data.message || "Upload failed");
			}
			setUploadStatus(`Success: ${data.message} (ID: ${data.id})`);
		} catch (e) {
			// If the token is invalid (not admin), the API will reject it here.
			setError(e.message);
			setUploadStatus(`Error: ${e.message}`);
		}
		setLoading(false);
	};

	if (!user) return <LoadingSpinner>Loading</LoadingSpinner>;

	return (
		<div className="container">
			<div className="auth-section">
				<p>Welcome, Admin {user.email}!</p>
				<button onClick={handleLogout}>Logout</button>
				<br />
				<Link to="/">Back to Role Selection</Link>
				{/* The error will now show API errors (e.g., if you're not an admin) */}
				{error && <p className="error">{error}</p>}
			</div>

			<div className="admin-section">
				<h2>Admin Panel: Upload Statement</h2>
				<input
					type="text"
					placeholder="Customer User ID (UID)"
					onChange={(e) => setUploadCustomerId(e.target.value)}
				/>
				<input
					type="file"
					accept="application/pdf"
					onChange={(e) => setUploadFile(e.target.files[0])}
				/>
				<button onClick={handleUpload} disabled={loading}>
					{loading ? "Uploading..." : "Upload"}
				</button>
				{uploadStatus && <p>{uploadStatus}</p>}
			</div>
		</div>
	);
}
