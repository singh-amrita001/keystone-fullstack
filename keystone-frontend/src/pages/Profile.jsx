
import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { backendUrl } from "../config/backendUrl";
import {
  uploadProfilePic,
  updateProfile,
} from "../services/userService";

import "../styles/Profile.css";

function Profile() {
  const DEFAULT_PROFILE_PIC =
    "https://i.pravatar.cc/150?img=12";

  const [name, setName] = useState(
    localStorage.getItem("name") || ""
  );

  const email = localStorage.getItem("email") || "";
  const role = localStorage.getItem("role") || "";

  const savedProfilePic = localStorage.getItem("profilePic");

  const [profilePic, setProfilePic] = useState(
    savedProfilePic &&
      savedProfilePic !== "null" &&
      savedProfilePic !== "undefined"
      ? savedProfilePic
      : DEFAULT_PROFILE_PIC
  );

  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Select and preview a profile picture.
  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    // Release the previous temporary preview URL, if applicable.
    if (profilePic.startsWith("blob:")) {
      URL.revokeObjectURL(profilePic);
    }

    setSelectedFile(file);

    const previewUrl = URL.createObjectURL(file);
    setProfilePic(previewUrl);
  };

  // Resolve profile image URLs for local and deployed environments.
  const getProfileImage = () => {
    if (!profilePic) {
      return DEFAULT_PROFILE_PIC;
    }

    return backendUrl(profilePic);
  };

  // Save the name and, optionally, the profile picture.
  const handleSave = async () => {
    if (!email) {
      alert("User email not found. Please login again.");
      return;
    }

    if (!name.trim()) {
      alert("Name is required.");
      return;
    }

    try {
      setLoading(true);

      // Step 1: Save the name independently of the picture.
      const updatedUser = await updateProfile(
        email,
        name.trim()
      );

      const savedName = updatedUser?.name || name.trim();

      setName(savedName);
      localStorage.setItem("name", savedName);

      // Step 2: Upload a picture only if one was selected.
      if (selectedFile) {
        const response = await uploadProfilePic(
          email,
          selectedFile
        );

        const uploadedProfilePic =
          response?.profilePic ||
          response?.data?.profilePic ||
          response?.user?.profilePic;

        if (!uploadedProfilePic) {
          alert(
            "Name saved, but the server did not return the picture URL."
          );
          return;
        }

        // Replace the temporary preview with the saved image URL.
        setProfilePic(uploadedProfilePic);

        localStorage.setItem(
          "profilePic",
          uploadedProfilePic
        );

        setSelectedFile(null);

        // Clear the file input after a successful upload.
        const fileInput = document.getElementById(
          "profile-upload"
        );

        if (fileInput) {
          fileInput.value = "";
        }
      }

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("PROFILE UPDATE ERROR:", error);
      console.error(
        "SERVER RESPONSE:",
        error?.response?.data
      );

      const serverError = error?.response?.data;

      alert(
        serverError?.message ||
          serverError?.error ||
          (typeof serverError === "string"
            ? serverError
            : "Profile update failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <Sidebar />

      <main className="profile-page">
        <div className="profile-container">
          {/* Page header */}
          <div className="profile-page-header">
            <div>
              <span className="profile-eyebrow">
                ACCOUNT PROFILE
              </span>

              <h1>My Profile</h1>

              <p>
                Manage your personal information and profile
                picture.
              </p>
            </div>
          </div>

          {/* Profile card */}
          <section className="profile-card">
            <div className="profile-orb profile-orb-one"></div>
            <div className="profile-orb profile-orb-two"></div>

            {/* Profile header */}
            <div className="profile-header">
              <label
                htmlFor="profile-upload"
                className="profile-image-wrapper"
                title="Click to change profile picture"
              >
                <img
                  src={getProfileImage()}
                  alt="Profile"
                  className="profile-image"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src =
                      DEFAULT_PROFILE_PIC;
                  }}
                />

                <div className="camera-icon">📷</div>
                <div className="image-glow"></div>
              </label>

              <input
                type="file"
                id="profile-upload"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                hidden
                onChange={handleImageUpload}
              />

              <h2>{name || "User"}</h2>

              <span className="profile-role">
                {role || "User"}
              </span>

              <p className="profile-email">{email}</p>

              {selectedFile && (
                <div className="profile-selected-file">
                  ✓ {selectedFile.name}
                </div>
              )}
            </div>

            {/* Profile information */}
            <div className="profile-form">
              <div className="field">
                <label htmlFor="profile-name">Name</label>

                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Enter your name"
                />
              </div>

              <div className="field">
                <label htmlFor="profile-email">Email</label>

                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  disabled
                />

                <small>
                  Email address cannot be changed.
                </small>
              </div>

              <div className="field">
                <label htmlFor="profile-role">Role</label>

                <input
                  id="profile-role"
                  type="text"
                  value={role}
                  disabled
                />

                <small>
                  Your role is managed by the system.
                </small>
              </div>
            </div>

            {/* Save button */}
            <div className="profile-actions">
              <button
                type="button"
                className="save-btn"
                onClick={handleSave}
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : selectedFile
                  ? "Update Profile"
                  : "Save Changes"}
              </button>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default Profile;
