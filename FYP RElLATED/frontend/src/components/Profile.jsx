import { useEffect, useState } from "react";
import {
  getProfile,
  updateProfile,
  updatePassword,
  uploadProfileImage,
} from "../services/authService";

// Country codes for phone
const countryCodes = ["+1", "+44", "+92", "+91", "+61"]; // Add more as needed

export default function Profile() {
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [passwordData, setPasswordData] = useState({ old_password: "", new_password: "" });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    getProfile()
      .then((res) => {
        setProfile(res.data);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePhoneChange = (e) => {
    setProfile({ ...profile, phone: e.target.value });
  };

  const handleUpdate = () => {
    updateProfile(profile)
      .then(() => alert("Profile updated successfully"))
      .catch(() => alert("Update failed"));
  };

  const handlePasswordChange = () => {
    updatePassword(passwordData)
      .then(() => {
        alert("Password changed successfully");
        setPasswordData({ old_password: "", new_password: "" });
      })
      .catch(() => alert("Old password incorrect"));
  };

  const handleImageUpload = () => {
    if (!imageFile) return alert("Select an image first");
    const formData = new FormData();
    formData.append("image", imageFile);

    uploadProfileImage(formData)
      .then((res) => {
        alert("Image uploaded successfully");
        setProfile({ ...profile, profile_image: res.data.profile_image });
      })
      .catch(() => alert("Image upload failed"));
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow mt-10">
      <h2 className="text-2xl font-bold mb-6">My Profile</h2>

      {/* Profile Image */}
      <div className="flex items-center mb-6">
        <img
          src={profile.profile_image ? `http://127.0.0.1:5000/uploads/${profile.profile_image}` : "/default.png"}
          alt="Profile"
          className="w-24 h-24 rounded-full mr-4 object-cover"
        />
        <div>
          <input type="file" onChange={(e) => setImageFile(e.target.files[0])} />
          <button
            onClick={handleImageUpload}
            className="mt-2 px-4 py-1 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Upload Image
          </button>
        </div>
      </div>

      {/* Edit Profile */}
      <div className="space-y-3">
        <input
          className="border p-2 w-full rounded"
          name="username"
          value={profile.username || ""}
          onChange={handleChange}
          placeholder="Name"
        />

        <input
          className="border p-2 w-full rounded"
          name="email"
          value={profile.email || ""}
          onChange={handleChange}
          placeholder="Email"
        />

        {/* Phone number with country code */}
        <div className="flex space-x-2">
          <select
            className="border p-2 rounded"
            value={profile.phone?.split(" ")[0] || ""}
            onChange={(e) => handlePhoneChange({ target: { value: e.target.value + " " + (profile.phone?.split(" ")[1] || "") } })}
          >
            {countryCodes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <input
            className="border p-2 w-full rounded"
            value={profile.phone?.split(" ")[1] || ""}
            onChange={(e) => handlePhoneChange({ target: { value: (profile.phone?.split(" ")[0] || "+1") + " " + e.target.value } })}
            placeholder="Phone number"
          />
        </div>

        {/* Date of Birth */}
        <input
          type="date"
          className="border p-2 w-full rounded"
          name="dob"
          value={profile.dob || ""}
          onChange={handleChange}
        />

        <button
          onClick={handleUpdate}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Save Profile
        </button>
      </div>

      {/* Change Password */}
      <div className="mt-6 border-t pt-4 space-y-2">
        <h3 className="font-bold mb-2">Change Password</h3>
        <input
          type="password"
          className="border p-2 w-full rounded"
          placeholder="Old Password"
          value={passwordData.old_password}
          onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
        />
        <input
          type="password"
          className="border p-2 w-full rounded"
          placeholder="New Password"
          value={passwordData.new_password}
          onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
        />
        <button
          onClick={handlePasswordChange}
          className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
        >
          Change Password
        </button>
      </div>
    </div>
  );
}
