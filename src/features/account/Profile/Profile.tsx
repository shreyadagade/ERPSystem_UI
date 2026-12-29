
import { Link } from 'react-router-dom';
import { useSession } from '@/core/auth/hooks';
import './Profile.css';

export default function Profile() {
  const s = useSession();
  const employeeName = s.employeeName;
  const role = s.roleName;
  const roles = s.roles;

  return (
    <div className="ciit-host cmp-profile">
      <div className="profile-page">

        <div className="profile-header">
          <div>
            <h2>My Profile</h2>
            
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
              <Field label="Employee Name" value={employeeName} />
              <Field label="Employee Code" value={s.employeeCode} />
              <Field label="Username" value={s.username} />
              <Field label="Email Address" value={s.email} />
              <Field label="Mobile Number" value={s.mobile} />
              <Field label="Branch" value={s.branch} />
              
            </div>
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

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="profile-field">
      <label>{label}</label>
      <div className="profile-value">{value || 'Not available'}</div>
    </div>
  );
}
