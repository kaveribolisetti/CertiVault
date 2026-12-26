
import { useEffect, useState } from "react";

import { QRCodeCanvas } from "qrcode.react";

import AdminDashboard from "./AdminDashboard";
import "./App.css";

const API = "https://certivault-ka5d.onrender.com/api/certificates";

function App() {

  const verificationId = window.location.pathname.startsWith("/verify/")
    ? window.location.pathname.split("/")[2]
    : null;

const [verificationResult, setVerificationResult] = useState(null);
const [verificationLoading, setVerificationLoading] = useState(false);
    const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [authMode, setAuthMode] = useState("login");

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [organization, setOrganization] = useState("");
  const [certificateName, setCertificateName] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [file, setFile] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedOrganization, setSelectedOrganization] = useState("All");
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState(null);

const [editForm, setEditForm] = useState({
  studentName: "",
  certificateName: "",
  organization: "",
  issueDate: ""
});


const handleAuth = async (e) => {
  e.preventDefault();

  try {
    const endpoint =
      authMode === "login" ? "login" : "register";

    const response = await fetch(
      `https://certivault-ka5d.onrender.com/api/auth/${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(authForm)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Authentication failed");
    }

    if (authMode === "register") {
      setMessage("Registration successful! Please login.");
      setAuthMode("login");
    } else {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      setMessage("Login successful!");
    }

    setAuthForm({
      name: "",
      email: "",
      password: ""
    });

  } catch (error) {
    setMessage(error.message);
  }
};

const fetchCertificates = async () => {
  try {
    const response = await fetch(API, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load certificates");
    }

    setCertificates(data.certificates || []);

  } catch (error) {
    setMessage(error.message || "Unable to load certificates");
  }
};


useEffect(() => {
    if (!verificationId) return;

    const verifyCertificate = async () => {
        try {
            setVerificationLoading(true);

            const response = await fetch(
                `${API}/verify/${verificationId}`
            );

            const data = await response.json();
            setVerificationResult(data);

        } catch (error) {
            setVerificationResult({
                valid: false,
                message: "Unable to verify certificate"
            });
        } finally {
            setVerificationLoading(false);
        }
    };

    verifyCertificate();
}, [verificationId]);


useEffect(() => {
    if (token && !verificationId) {
        fetchCertificates();
    }
}, [token, verificationId]);


  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a certificate file");
      return;
    }

    const formData = new FormData();
    formData.append("studentName", studentName);
    formData.append("organization", organization);
    formData.append("certificateName", certificateName);
    formData.append("issueDate", issueDate);
    formData.append("certificate", file);

    try {
      setLoading(true);
      setMessage("");

const response = await fetch(`${API}/upload`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`
  },
  body: formData
});
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage("Certificate uploaded successfully!");

      setStudentName("");
      setOrganization("");
      setCertificateName("");
      setIssueDate("");
      setFile(null);
      e.target.reset();

      fetchCertificates();
    } catch (error) {
      setMessage(error.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this certificate?")) {
      return;
    }

    try {
const response = await fetch(`${API}/${id}`, {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${token}`
  }
});

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage("Certificate deleted successfully!");
      fetchCertificates();
    } catch (error) {
      setMessage(error.message || "Deletion failed");
    }
  };

const handleEditClick = (cert) => {
  setEditingId(cert._id);

  setEditForm({
    studentName: cert.studentName,
    certificateName: cert.certificateName,
    organization: cert.organization,
    issueDate: new Date(cert.issueDate).toISOString().split("T")[0]
  });
};

const handleUpdate = async (e) => {
  e.preventDefault();

  try {
const response = await fetch(`${API}/${editingId}`, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify(editForm)
});
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    setMessage("Certificate updated successfully!");
    setEditingId(null);

    await fetchCertificates();

  } catch (error) {
    setMessage(error.message || "Update failed");
  }
};


const organizations = [
  "All",
  ...new Set(certificates.map((cert) => cert.organization))
];

const totalCertificates = certificates.length;

const totalOrganizations = new Set(
  certificates.map((cert) => cert.organization)
).size;

const recentUploads = certificates.filter((cert) => {
  const uploadedDate = new Date(cert.uploadedAt);
  const today = new Date();

  return (
    uploadedDate.getMonth() === today.getMonth() &&
    uploadedDate.getFullYear() === today.getFullYear()
  );
}).length;

const filteredCertificates = certificates.filter((cert) => {
  const matchesSearch =
    `${cert.studentName} ${cert.organization} ${cert.certificateName}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesOrganization =
    selectedOrganization === "All" ||
    cert.organization === selectedOrganization;

  return matchesSearch && matchesOrganization;
});


if (verificationId) {
    const isValid = verificationResult?.valid;

    return (
        <div className="app verification-page">
            <header className="navbar">
                <h2>CertiVault</h2>
                <span>Certificate Verification</span>
            </header>

            <main className="verification-container">
                <section className={`verification-card ${isValid ? "verified" : "failed"}`}>
                    <div className="verification-icon">
                        {verificationLoading ? "…" : isValid ? "✓" : "✕"}
                    </div>

                    <h1>
                        {verificationLoading
                            ? "Verifying Certificate"
                            : isValid
                            ? "Certificate Verified"
                            : "Verification Failed"}
                    </h1>

                    <p className="verification-message">
                        {verificationLoading
                            ? "Please wait while we verify this certificate."
                            : verificationResult?.message || "Unable to verify certificate"}
                    </p>

                    {isValid && verificationResult.certificate && (
                        <div className="verification-details">
                            <p><strong>Student Name</strong><span>{verificationResult.certificate.studentName}</span></p>
                            <p><strong>Certificate Name</strong><span>{verificationResult.certificate.certificateName}</span></p>
                            <p><strong>Organization</strong><span>{verificationResult.certificate.organization}</span></p>
                            <p><strong>Issue Date</strong><span>{new Date(verificationResult.certificate.issueDate).toLocaleDateString()}</span></p>
                            <p><strong>Verification ID</strong><span>{verificationId}</span></p>
                        </div>
                    )}

                    <p className="verification-footer">
                        CertiVault – Secure Certificate Verification
                    </p>
                </section>
            </main>
        </div>
    );
}


if (!token) {



  return (
    <div className="app">
      <header className="navbar">
        <h2>CertiVault</h2>
        <span>Certificate Management System</span>
      </header>

      <main className="container">
        <section className="upload-section">
          <h2>
            {authMode === "login" ? "Welcome Back" : "Create Account"}
          </h2>

          <p>
            {authMode === "login"
              ? "Login to manage your certificates."
              : "Register to create your CertiVault account."}
          </p>

          {message && <div className="message">{message}</div>}

          <form onSubmit={handleAuth}>
            {authMode === "register" && (
              <input
                type="text"
                placeholder="Full Name"
                value={authForm.name}
                onChange={(e) =>
                  setAuthForm({ ...authForm, name: e.target.value })
                }
                required
              />
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={authForm.email}
              onChange={(e) =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              required
            />

            <input
              type="password"
              placeholder="Password (minimum 8 characters)"
              value={authForm.password}
              onChange={(e) =>
                setAuthForm({ ...authForm, password: e.target.value })
              }
              minLength={8}
              required
            />

            <button type="submit">
              {authMode === "login" ? "Login" : "Register"}
            </button>
          </form>

          <p>
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setMessage("");
              }}
            >
              {authMode === "login" ? "Register" : "Login"}
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}

if (user?.role === "admin") {
    return (
        <AdminDashboard
            user={user}
            onLogout={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setToken("");
                setUser(null);
                setCertificates([]);
            }}
        />
    );
}
return (
  <div className="app">
    <header className="navbar">
      <h2>CertiVault</h2>
      <span>Welcome, {user?.name || "User"}</span>
      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setToken("");
          setUser(null);
          setCertificates([]);
        }}
      >
        Logout
      </button>
    </header>

    <main className="container">
      <section className="welcome">
        <h1>Manage Your Certificates</h1>
        <p>Upload, organize and manage all your certificates in one place.</p>
      </section>

      {message && <div className="message">{message}</div>}

      <section className="stats-grid">
        <div className="stat-card">
          <h3>Total Certificates</h3>
          <p>{totalCertificates}</p>
        </div>
        <div className="stat-card">
          <h3>Total Organizations</h3>
          <p>{totalOrganizations}</p>
        </div>
        <div className="stat-card">
          <h3>Recent Uploads</h3>
          <p>{recentUploads}</p>
        </div>
      </section>

      <section className="upload-section">
        <h2>Upload Certificate</h2> 
        <form onSubmit={handleUpload}>
          <div className="form-grid">
            <input
              type="text"
              placeholder="Student Name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Organization"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Certificate Name"
              value={certificateName}
              onChange={(e) => setCertificateName(e.target.value)}
              required
            />
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              required
            />
          </div>

          <label className="file-label">
            Select Certificate (PDF/JPG)
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files[0])}
              required
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload Certificate"}
          </button>
        </form>
      </section>

      {editingId && (
        <section className="upload-section edit-section">
          <h2>Edit Certificate</h2>
          <form onSubmit={handleUpdate}>
            <div className="form-grid">
              <input
                type="text"
                placeholder="Student Name"
                value={editForm.studentName}
                onChange={(e) =>
                  setEditForm({ ...editForm, studentName: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Organization"
                value={editForm.organization}
                onChange={(e) =>
                  setEditForm({ ...editForm, organization: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Certificate Name"
                value={editForm.certificateName}
                onChange={(e) =>
                  setEditForm({ ...editForm, certificateName: e.target.value })
                }
                required
              />
              <input
                type="date"
                value={editForm.issueDate}
                onChange={(e) =>
                  setEditForm({ ...editForm, issueDate: e.target.value })
                }
                required
              />
            </div>
            <button type="submit">Save Changes</button>
            <button type="button" className="delete-btn"
              onClick={() => setEditingId(null)}>
              Cancel
            </button>
          </form>
        </section>
      )}

      <section className="certificates-section">
        <div className="section-heading">
          <h2>My Certificates</h2>
          <span>{certificates.length} Certificates</span>
        </div>

        <input
          className="search"
          type="text"
          placeholder="Search by name, organization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="search"
          value={selectedOrganization}
          onChange={(e) => setSelectedOrganization(e.target.value)}
        >
          {organizations.map((org) => (
            <option key={org} value={org}>{org}</option>
          ))}
        </select>

        <div className="certificate-grid">
          {filteredCertificates.map((cert) => (
            <div className="certificate-card" key={cert._id}>
              <div className="card-icon">📄</div>
              <h3>{cert.certificateName}</h3>
              <p><strong>Student:</strong> {cert.studentName}</p>
              <p><strong>Organization:</strong> {cert.organization}</p>
              <p>
                <strong>Issue Date:</strong>{" "}
                {new Date(cert.issueDate).toLocaleDateString()}
              </p>

              
              <p><strong>File:</strong> {cert.fileName}</p>

              <div className="qr-section">
    <h4>Certificate Verification QR</h4>

    <QRCodeCanvas
        value={`${window.location.origin}/verify/${cert.verificationId}`}
        size={160}
        level="H"
    />

    <p>Scan to verify this certificate</p>
</div>


<button
  className="view-btn"
  onClick={async () => {
    try {
      const response = await fetch(
        `${API}/view/${cert._id}`,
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
      const url = window.URL.createObjectURL(blob);

      window.open(url, "_blank");

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 60000);

    } catch (error) {
      setMessage(error.message);
    }
  }}
>
  View
</button>


              <button
  className="download-btn"
  onClick={async () => {
    try {
      const response = await fetch(
        `${API}/download/${cert._id}`,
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
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = cert.fileName;
      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      setMessage(error.message);
    }
  }}
>
  Download
</button>

              <button className="edit-btn"
                onClick={() => handleEditClick(cert)}>
                Edit
              </button>

              <button className="delete-btn"
                onClick={() => handleDelete(cert._id)}>
                Delete
              </button>
            </div>
          ))}
        </div>

        {filteredCertificates.length === 0 && (
          <p className="empty">
            No certificates found. Upload your first certificate!
          </p>
        )}
      </section>
    </main>
  </div>
);

}

export default App;
