
import React, { useEffect, useState } from "react";

function AdminDashboard({ user, onLogout }) {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalCertificates: 0,
        totalOrganizations: 0
    });

    const [users, setUsers] = useState([]);
    const [certificates, setCertificates] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const token = localStorage.getItem("token");

                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const [
                    statsResponse,
                    usersResponse,
                    certificatesResponse
                ] = await Promise.all([
                    fetch("https://certivault-ka5d.onrender.com/api/admin/stats", { headers }),
                    fetch("https://certivault-ka5d.onrender.com/api/admin/users", { headers }),
                    fetch("https://certivault-ka5d.onrender.com/api/admin/certificates", { headers })
                ]);

                const statsData = await statsResponse.json();
                const usersData = await usersResponse.json();
                const certificatesData = await certificatesResponse.json();

                if (
                    !statsResponse.ok ||
                    !usersResponse.ok ||
                    !certificatesResponse.ok
                ) {
                    throw new Error("Unable to load admin data");
                }

                setStats(statsData);
                setUsers(usersData);
                setCertificates(certificatesData);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, []);

    const filteredCertificates = certificates.filter((cert) => {
        const searchText = search.toLowerCase();

        return (
            cert.studentName?.toLowerCase().includes(searchText) ||
            cert.certificateName?.toLowerCase().includes(searchText) ||
            cert.organization?.toLowerCase().includes(searchText) ||
            cert.user?.name?.toLowerCase().includes(searchText) ||
            cert.user?.email?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="app">
            <header className="navbar">
                <h2>CertiVault Admin</h2>
                <span>Welcome, {user?.name || "Admin"}</span>
                <button onClick={onLogout}>Logout</button>
            </header>

            <main className="container">
                <section className="welcome">
                    <h1>Admin Dashboard</h1>
                    <p>Manage users and monitor certificate activity.</p>
                </section>

                {error && <p className="error-message">{error}</p>}

                <section className="stats-grid">
                    <div className="stat-card">
                        <h3>Total Users</h3>
                        <p>{loading ? "Loading..." : stats.totalUsers}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Total Certificates</h3>
                        <p>{loading ? "Loading..." : stats.totalCertificates}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Total Organizations</h3>
                        <p>{loading ? "Loading..." : stats.totalOrganizations}</p>
                    </div>
                </section>

                <section className="user-management">
                    <h2>User Management</h2>

                    {loading ? (
                        <p>Loading users...</p>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Certificates</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.map((item) => (
                                        <tr key={item._id}>
                                            <td>{item.name}</td>
                                            <td>{item.email}</td>
                                            <td>{item.role}</td>
                                            <td>{item.certificateCount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className="user-management">
                    <h2>Certificate Management</h2>
                    <p>View certificates uploaded by all users.</p>

                    <input
                        type="text"
                        placeholder="Search by student, certificate, organization or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    {loading ? (
                        <p>Loading certificates...</p>
                    ) : filteredCertificates.length === 0 ? (
                        <p>No certificates found.</p>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Certificate Name</th>
                                        <th>Student Name</th>
                                        <th>Organization</th>
                                        <th>Owner Email</th>
                                        <th>Issue Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredCertificates.map((cert) => (
                                        <tr key={cert._id}>
                                            <td>{cert.certificateName}</td>
                                            <td>{cert.studentName}</td>
                                            <td>{cert.organization}</td>
                                            <td>{cert.user?.email || "Unassigned"}</td>
                                            <td>
                                                {cert.issueDate
                                                    ? new Date(cert.issueDate).toLocaleDateString()
                                                    : "N/A"}
                                            </td>
                                            
<td>
    <button
        onClick={async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    `https://certivault-ka5d.onrender.com/api/admin/certificates/view/${cert._id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to view certificate");
                }

                const blob = await response.blob();
                const fileURL = URL.createObjectURL(blob);
                window.open(fileURL, "_blank");

                setTimeout(() => URL.revokeObjectURL(fileURL), 60000);
            } catch (error) {
                alert(error.message);
            }
        }}
    >
        View
    </button>

    <button
        onClick={async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    `https://certivault-ka5d.onrender.com/api/admin/certificates/view/${cert._id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to download certificate");
                }

                const blob = await response.blob();
                const fileURL = URL.createObjectURL(blob);

                const link = document.createElement("a");
                link.href = fileURL;
                link.download = cert.fileName || "certificate";
                document.body.appendChild(link);
                link.click();
                link.remove();

                URL.revokeObjectURL(fileURL);
            } catch (error) {
                alert(error.message);
            }
        }}
    >
        Download
    </button>

    <button
    disabled={certificates.length <= 1}
    title={
        certificates.length <= 1
            ? "Keep at least one certificate"
            : "Delete certificate"
    }
    onClick={async () => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${cert.certificateName}?`
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                `https://certivault-ka5d.onrender.com/api/admin/certificates/${cert._id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete certificate");
            }

            setCertificates((prev) =>
                prev.filter((item) => item._id !== cert._id)
            );

            alert("Certificate deleted successfully!");
        } catch (error) {
            alert(error.message);
        }
    }}
>
    Delete
</button>
</td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default AdminDashboard;
