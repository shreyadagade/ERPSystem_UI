
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '@/core/auth/hooks';
import { getUserProfile, updateUserProfile } from '@/api/userApi';
import type { UserProfile } from '@/types/user';
import './Profile.css';

export default function Profile() {
  const s = useSession();

  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    employeeName: '',
    birthDate: '',
    qualification: '',
    gender: '',
    aadharCardNumber: '',
    panNumber: '',
    localAddress: '',
    joiningDate: ''
  });

  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getUserProfile();
        setProfile(data);
      } catch (error) {
        console.error('Failed to load profile:', error);
      }
    };

    void loadProfile();
  }, []);

  const handleEditProfile = () => {
    setEditForm({
      employeeName: profile?.employeeName || '',
      birthDate: profile?.birthDate || '',
      qualification: profile?.qualification || '',
      gender: profile?.gender || '',
      aadharCardNumber: profile?.aadharCardNumber || '',
      panNumber: profile?.panNumber || '',
      localAddress: profile?.localAddress || '',
      joiningDate: profile?.joiningDate || ''
    });

    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
  try {
    await updateUserProfile({
      employeeName: editForm.employeeName,
      birthDate: editForm.birthDate || null,
      qualification: editForm.qualification || null,
      gender: editForm.gender || null,
      aadharCardNumber: editForm.aadharCardNumber || null,
      panNumber: editForm.panNumber || null,
      localAddress: editForm.localAddress || null,
      joiningDate: editForm.joiningDate || null
    });

    const updatedProfile = await getUserProfile();
    setProfile(updatedProfile);
    setIsEditing(false);

    alert('Profile updated successfully!');
  } catch (error) {
    console.error('Failed to update profile:', error);
    alert('Failed to update profile. Please try again.');
  }
};

  const employeeName = s.employeeName;
  const role = s.roleName;
  const roles = s.roles;

  return (
    <div className="ciit-host cmp-profile">
      <div className="profile-page">

        <div className="profile-header">
          <div className="profile-header-content">
            <h2>My Profile</h2>
            <button type="button" className="profile-edit-btn" onClick={handleEditProfile}>
              ✎ Edit Profile
            </button>
          </div>
        </div>
        <div className="profile-card">

          <div className="profile-identity">
            <div className="profile-avatar">
              {employeeName.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="profile-identity-info">
              <h3>{employeeName || 'User'}</h3>
              <span>{role || 'Employee'}</span>
            </div>
          </div>

          <div className="profile-section">
            <div className="profile-section-title">
              <span className="section-icon">▤</span>
              <h4>Personal Information</h4>
            </div>

            <div className="profile-grid">
              {isEditing ? (
                <div className="profile-field">
                  <label>Employee Name</label>
                  <input
                    type="text"
                    value={editForm.employeeName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, employeeName: e.target.value })
                    }
                  />
                </div>
              ) : (
                <Field label="Employee Name" value={profile?.employeeName || employeeName} />
              )}
              <Field label="Employee Code" value={profile?.employeeCode || s.employeeCode} />
              <Field label="Username" value={profile?.username || s.username} />
              <Field label="Email Address" value={profile?.emailAddress || s.email} />
              <Field label="Mobile Number" value={profile?.mobileNumber || s.mobile} />
              {isEditing ? (
                <div className="profile-field">
                  <label>Birth Date</label>
                  <input
                    type="date"
                    value={editForm.birthDate ? editForm.birthDate.substring(0, 10) : ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, birthDate: e.target.value })
                    }
                  />
                </div>
              ) : (
                <Field label="Birth Date" value={profile?.birthDate} />
              )}
              {isEditing ? (
                <div className="profile-field">
                  <label>Joining Date</label>
                  <input
                    type="date"
                    value={editForm.joiningDate ? editForm.joiningDate.substring(0, 10) : ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, joiningDate: e.target.value })
                    }
                  />
                </div>
              ) : (
                <Field label="Joining Date" value={profile?.joiningDate?.substring(0, 10)}/>
              )}
              {isEditing ? (
                <div className="profile-field">
                  <label>Qualification</label>
                  <input
                    type="text"
                    value={editForm.qualification}
                    onChange={(e) =>
                      setEditForm({ ...editForm, qualification: e.target.value })
                    }
                  />
                </div>
              ) : (
                <Field label="Qualification" value={profile?.qualification} />
              )}
              {isEditing ? (
                <div className="profile-field">
                  <label>Gender</label>
                  <select
                    value={editForm.gender}
                    onChange={(e) =>
                      setEditForm({ ...editForm, gender: e.target.value })
                    }
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              ) : (
                <Field label="Gender" value={profile?.gender} />
              )}
              {isEditing ? (
                <div className="profile-field">
                  <label>Aadhaar Card Number</label>
                  <input
                    type="text"
                    maxLength={12}
                    value={editForm.aadharCardNumber}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        aadharCardNumber: e.target.value.replace(/\D/g, '')
                      })
                    }
                  />
                </div>
              ) : (
                <Field label="Aadhaar Card Number" value={profile?.aadharCardNumber} />
              )}
              {isEditing ? (
                <div className="profile-field">
                  <label>PAN Number</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={editForm.panNumber}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        panNumber: e.target.value.toUpperCase()
                      })
                    }
                  />
                </div>
              ) : (
                <Field label="PAN Number" value={profile?.panNumber} />
              )}
              {isEditing ? (
                <div className="profile-field">
                  <label>Local Address</label>
                  <textarea
                    rows={1}
                    value={editForm.localAddress}
                    onChange={(e) =>
                      setEditForm({ ...editForm, localAddress: e.target.value })
                    }
                  />
                </div>
              ) : (
                <Field label="Local Address" value={profile?.localAddress} />
              )}
              <Field label="Branch" value={profile?.branchName || s.branch} />
            </div>

            {isEditing && (
              <div className="profile-edit-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button type="button" className="profile-save-btn" onClick={handleSaveProfile}> Save Changes </button>
              </div>
            )}
          </div>

          <div className="profile-section access-section">
            <div className="profile-section-title">
              <span className="section-icon">♙</span>
              <h4>Access Information</h4>
            </div>

            <div className="profile-grid access-grid">
              <Field label="Primary Role" value={role} />

              <div className="profile-field">
                <label>Assigned Roles</label>
                <div className="role-list">
                  {roles.length > 0 ? (
                    roles.map((r) => (
                      <span key={r} className="role-badge">{r}</span>
                    ))
                  ) : (
                    <span className="profile-value-text">Not available</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="profile-security">
            <div className="security-left">
              <div className="security-icon">🔐</div>
              <div>
                <h4>Account Security</h4>

              </div>
            </div>

            <div className="security-right">
              <span className="password-status">


              </span>

              <Link
                className="change-password-btn"
                to="/main/change-password"
              >
                Change Password <span></span>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string | number | null; }) {
  return (
    <div className="profile-field">
      <label>{label}</label>
      <div className="profile-value">{value ?? ''}</div>
    </div>
  );
}
